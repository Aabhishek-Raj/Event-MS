import { GetOrderDetails } from "../utils/broker/api";
import { PaymentGateway } from "../utils";
import { SendPaymentUpdateMessage } from "./broker.service";

export const CreatePayment = async (
  userId: number,
  orderId: number,
  paymentGateway: PaymentGateway
) => {
  // get order details from order service
  const order = await GetOrderDetails(orderId);
  if (order.customerId !== userId) {
    throw new Error("user not authorised to create payment");
  }

  // create a new payment record
  const amountInCents = order.amount * 100
  const orderMetaData = {
    orderId: order.orderNumber,
    userId: userId
  }
  
  // call payment gateway to create payment
  const paymentResponse = await paymentGateway.createPayment(amountInCents, orderMetaData)

  // return payment secrets
  return {
    secret: paymentResponse.secret,
    pubKey: paymentResponse.pubKey,
    amount: paymentResponse.amount,
    order: order // just for testing
  };
};

export const VerifyPayment = async (
  paymentId: string,
  paymentGateway: PaymentGateway
) => {
  // call payment Gateway to verify payment
  const paymentResponse = await paymentGateway.getPayment(paymentId)
  console.log(paymentResponse)

  // update order status through message broker
  const response = await SendPaymentUpdateMessage({
    orderNumber: paymentResponse.orderNumber,
    status: paymentResponse.status,
    paymentLog: paymentId
  })
  console.log('Message broker response', response)
  
  // return payment status <= not nacecessary just for response to frontend
  return {
    message: "Payment Verified",
    status: paymentResponse.status,
    paymentLog: paymentResponse.paymentLog
  }
};
