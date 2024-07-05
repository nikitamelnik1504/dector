import WhatsappAndroidChatter from "../custom/Chatter/WhatsappAndroidChatter";

class ChatterService {
  getWhatsappChatter(userId: number) {
    return new WhatsappAndroidChatter(userId);
  }
}

module.exports = ChatterService;
