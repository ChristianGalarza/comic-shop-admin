import type {
  DeliveryMethod,
  ManualPaymentMethod,
  ShippingAddress,
} from "./Order";
import type { PullList } from "./PullList";

export interface Address extends ShippingAddress {
  id: number;
  isDefault: boolean;
}

/** `id` es un UUID, a diferencia de los demás recursos. */
interface CustomerProfile {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  /** Aparta sin anticipo y paga al recoger. */
  trusted: boolean;
  hasAccount: boolean;
}

export interface CustomerSummary extends CustomerProfile {
  activeSubscriptions: number;
}

export interface CustomerDetail extends CustomerProfile {
  createdAt: string;
  addresses: Address[];
  pullList: PullList;
}

export interface CreateCustomerBody {
  name: string;
  phone: string;
  email?: string;
  trusted: boolean;
}

export interface UpdateCustomerBody {
  name?: string;
  phone?: string | null;
  trusted?: boolean;
}

export interface CreateAddressBody {
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  references?: string;
  isDefault: boolean;
}

export interface PayPullItemsBody {
  itemIds: number[];
  method: ManualPaymentMethod;
  deliveryMethod: DeliveryMethod;
  addressId?: number;
}
