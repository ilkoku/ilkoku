export const libraryPath = "/kutuphanem/satin-aldiklarim";
export const ordersPath = "/hesabim/odeme-gecmisi";
export const orderPath = (orderNo: string) => `${ordersPath}/${encodeURIComponent(orderNo)}`;
export const checkoutPath = (slug: string) => `/satinal/${encodeURIComponent(slug)}`;
export const testPaymentPath = (paymentId: string) => `/satinal/deneme-odemesi/${paymentId}`;

/** Sipariş bildirimlerinin bağlı olduğu kayıt türü. */
export const orderEntity = "order";
