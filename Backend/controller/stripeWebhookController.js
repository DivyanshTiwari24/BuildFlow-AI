import stripe from "../config/stripe.js";
import User from "../models/usermodel.js";

export const stripeWebhook = async (req, res) => {
  const signature = req.headers["stripe-signature"];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("Webhook signature verification failed:", error.message);
    return res.status(400).json({ message: `Webhook error: ${error.message}` });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata?.userId;
    const credits = Number(session.metadata?.credits || 0);
    const plan = session.metadata?.plan;

    if (userId) {
      try {
        await User.findByIdAndUpdate(userId, {
          $inc: { credit: credits },
          ...(plan && { plan }),
        });
      } catch (err) {
        console.error("Failed to update user credits:", err);
        return res.status(500).json({ message: "Failed to update user credits" });
      }
    }
  }

  return res.status(200).json({ received: true });
};