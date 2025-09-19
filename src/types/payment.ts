export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'requires_payment_method' | 'requires_confirmation' | 'requires_action' | 'processing' | 'succeeded' | 'canceled';
  client_secret: string;
}

export interface PaymentMethod {
  id: string;
  type: 'card';
  card: {
    brand: string;
    last4: string;
    exp_month: number;
    exp_year: number;
  };
}

export interface PaymentDetails {
  bookingId: string;
  bookingType: 'lesson' | 'exam';
  amount: number;
  currency: string;
  description: string;
  customerEmail: string;
  customerName: string;
  metadata: {
    eventId: string;
    courseId?: string;
    examType?: string;
    instructorId?: string;
    lessonDate: string;
    lessonTime: string;
  };
}

export interface PaymentFormData {
  customerName: string;
  customerEmail: string;
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  savePaymentMethod: boolean;
}

export interface PaymentResult {
  success: boolean;
  paymentIntent?: PaymentIntent;
  error?: {
    type: string;
    code: string;
    message: string;
  };
}

export interface Invoice {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  paymentMethod: string;
  customerName: string;
  customerEmail: string;
  description: string;
  createdAt: Date;
  paidAt?: Date;
  metadata: Record<string, string>;
}
