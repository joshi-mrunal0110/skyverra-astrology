import "./WhatsAppFlyout.css";
import { FaWhatsapp } from "react-icons/fa";

function WhatsAppFlyout() {
  // Replace this with the actual WhatsApp number.
  // Use country code without + or spaces.
  const whatsappNumber = "917043158772";

  const message =
    "Hello, I would like to know more about your healing services.";

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-flyout"
      aria-label="Chat with us on WhatsApp"
    >
      <span className="whatsapp-flyout-text">
        Chat with us on WhatsApp
      </span>

      <span className="whatsapp-flyout-icon">
        <FaWhatsapp />
      </span>
    </a>
  );
}

export default WhatsAppFlyout;