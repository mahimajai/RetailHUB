import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import { CheckCircle, Home } from "lucide-react";

export default function OrderSuccess() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header cartCount={0} />

      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Order Placed Successfully!
          </h1>

          <p className="text-gray-600 mb-6">
            Thank you for your purchase. Your order has been received and is
            being processed.
          </p>

          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-1">Your Order ID:</p>
            <p className="text-xl font-mono font-bold text-blue-600 break-all">
              {orderId}
            </p>
          </div>

          <p className="text-gray-600 text-sm mb-6">
            We'll send you an email confirmation shortly with tracking
            information.
          </p>

          <Button
            onClick={() => navigate("/")}
            className="w-full"
            size="lg"
          >
            <Home className="w-4 h-4 mr-2" />
            Return to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
