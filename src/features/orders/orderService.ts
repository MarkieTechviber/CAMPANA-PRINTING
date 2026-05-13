import { api } from "../../api/client";
export const orderService = {
  list: () => api.orders(),
  get: (id: string) => api.order(id),
  create: api.createOrder,
  updateStatus: api.updateStatus,
  cancel: api.cancelOrder,
  release: api.releaseOrder
};
