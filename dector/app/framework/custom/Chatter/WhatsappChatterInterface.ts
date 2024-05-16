import ChatterInterface from "../../core/ChatterInterface";

interface WhatsappChatterInterface extends ChatterInterface {
  setReceiver(phone_number: string): void;
}

export default WhatsappChatterInterface;
