import { NOT_DELETED } from '../../common/utils/prisma-filters.js';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { CouponsService } from '../coupons/coupons.service.js';
import { InventoryService } from '../inventory/inventory.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { ShippingService } from '../shipping/shipping.service.js';
import type { CheckoutDto } from './dto/checkout.dto.js';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
    private readonly couponsService: CouponsService,
    private readonly shippingService: ShippingService,
    private readonly notifications: NotificationsService,
  ) {}

  private generateOrderNumber(): string {
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `YSS-${d}-${rand}`;
  }

  async validate(dto: CheckoutDto, userId?: string) {
    if (!dto.items.length) {
      throw new BadRequestException('Cart items are required');
    }
    const productIds = [...new Set(dto.items.map((i) => i.productId))];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, AND: [NOT_DELETED], status: 'ACTIVE' },
      include: { inventory: true, categories: true },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    const categoryIds: string[] = [];

    for (const item of dto.items) {
      const prod = productMap.get(item.productId);
      if (!prod) throw new BadRequestException('One or more products are unavailable');
      if ((prod.inventory?.quantityAvailable ?? 0) < item.quantity) {
        throw new BadRequestException(`Insufficient stock for ${prod.name}`);
      }
      categoryIds.push(...prod.categories.map((c) => c.categoryId));
      subtotal += Number(prod.price) * item.quantity;
    }

    let discountAmount = 0;
    if (dto.couponCode) {
      const res = await this.couponsService.validateCoupon(
        dto.couponCode,
        subtotal,
        userId,
        productIds,
        categoryIds,
      );
      discountAmount = res.discountAmount;
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shippingCost = this.shippingService.calculateShippingCost(discountedSubtotal);
    return {
      valid: true,
      subtotal,
      discountAmount,
      shippingCost,
      totalAmount: discountedSubtotal + shippingCost,
    };
  }

  async checkout(dto: CheckoutDto, userId?: string) {
    if (!dto.items.length) {
      throw new BadRequestException('Cart items are required');
    }

    if (dto.idempotencyKey) {
      const existing = await this.prisma.order.findUnique({
        where: { idempotencyKey: dto.idempotencyKey },
        include: { items: true, payments: true },
      });
      if (existing) return existing;
    }

    if (dto.paymentMethod === 'COD') {
      const codSetting = await this.prisma.siteSetting.findUnique({
        where: { key: 'cod_enabled' },
      });
      if (codSetting?.value === 'false') {
        throw new BadRequestException('Cash on Delivery is currently disabled');
      }
    }

    const productIds = [...new Set(dto.items.map((i) => i.productId))];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, AND: [NOT_DELETED], status: 'ACTIVE' },
      include: { variants: true, categories: true },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    const categoryIds: string[] = [];
    const orderItems: {
      productId: string;
      productName: string;
      productSlug: string;
      sku: string;
      variantLabel: string | null;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }[] = [];

    for (const item of dto.items) {
      const prod = productMap.get(item.productId);
      if (!prod) {
        throw new BadRequestException('One or more products are unavailable');
      }
      categoryIds.push(...prod.categories.map((c) => c.categoryId));

      let unitPrice = Number(prod.price);
      let sku = prod.sku;
      let variantLabel: string | null = null;

      if (item.variantId) {
        const variant = prod.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          throw new BadRequestException(`Invalid variant for ${prod.name}`);
        }
        unitPrice += Number(variant.priceDelta);
        sku = variant.sku;
        variantLabel = `${variant.name}: ${variant.value}`;
      }

      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;
      orderItems.push({
        productId: prod.id,
        productName: prod.name,
        productSlug: prod.slug,
        sku,
        variantLabel,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      });
    }

    let discountAmount = 0;
    let couponId: string | null = null;
    let couponCode: string | null = null;
    if (dto.couponCode) {
      const res = await this.couponsService.validateCoupon(
        dto.couponCode,
        subtotal,
        userId,
        productIds,
        categoryIds,
      );
      discountAmount = res.discountAmount;
      couponId = res.couponId;
      couponCode = res.code;
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shippingCost = this.shippingService.calculateShippingCost(discountedSubtotal);
    const totalAmount = discountedSubtotal + shippingCost;
    const orderNumber = this.generateOrderNumber();

    const normalizedEmail = dto.customerEmail.toLowerCase().trim();
    const existingUser = !userId
      ? await this.prisma.user.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        })
      : null;
    const resolvedUserId = userId || existingUser?.id || null;

    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          idempotencyKey: dto.idempotencyKey || null,
          userId: resolvedUserId,
          customerName: dto.customerName,
          customerEmail: normalizedEmail,
          customerPhone: dto.customerPhone,
          shippingAddress: dto.shippingAddress as unknown as object,
          subtotal,
          discountAmount,
          shippingCost,
          taxAmount: 0,
          totalAmount,
          couponCode,
          status: dto.paymentMethod === 'COD' ? 'CONFIRMED' : 'PENDING',
          paymentMethod: dto.paymentMethod,
          notes: dto.notes || null,
          items: { create: orderItems },
          payments: {
            create: {
              method: dto.paymentMethod,
              status: 'PENDING',
              amount: totalAmount,
              currency: 'INR',
            },
          },
        },
        include: { items: true, payments: true },
      });

      for (const item of orderItems) {
        await this.inventoryService.reserveStock(
          tx,
          item.productId,
          item.quantity,
          created.id,
        );
        if (dto.paymentMethod === 'COD') {
          await this.inventoryService.commitReservedStock(
            tx,
            item.productId,
            item.quantity,
            created.id,
          );
        }
      }

      if (couponId && userId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });
        await tx.couponUsage.create({
          data: { couponId, userId, orderId: created.id },
        });
      }

      return created;
    });

    // Non-blocking BullMQ notification
    void this.notifications.enqueue({
      userId: resolvedUserId || undefined,
      channel: 'EMAIL',
      recipient: normalizedEmail,
      subject: `Order ${order.orderNumber} Received — YourSecretSanta`,
      body: `Thank you ${dto.customerName}! Your order ${order.orderNumber} totaling ₹${totalAmount} has been created.`,
    });

    return {
      ...order,
      requiresAccountSetup: !resolvedUserId,
    };
  }
}
