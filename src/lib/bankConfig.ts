/**
 * Cấu hình thông tin ngân hàng thụ hưởng VietQR
 * Quán ăn / Doanh nghiệp nhận thanh toán
 */
export const BANK_CONFIG = {
  bankId: "VCB",
  bin: "970436",
  bankName: "Vietcombank",
  bankFullName: "Vietcombank (Ngoại Thương)",
  accountNo: "9334236824",
  accountName: "TRAN VAN BANG",
  template: "compact2",

  /**
   * Tạo đường dẫn ảnh VietQR chuẩn Napas 247
   * @param amount Số tiền chuyển khoản
   * @param addInfo Nội dung chuyển khoản
   */
  getQrUrl: (amount: number, addInfo: string) => {
    const encodedAddInfo = encodeURIComponent(addInfo);
    const encodedAccountName = encodeURIComponent(BANK_CONFIG.accountName);
    return `https://api.vietqr.io/image/${BANK_CONFIG.bin}-${BANK_CONFIG.accountNo}-${BANK_CONFIG.template}.jpg?amount=${amount}&addInfo=${encodedAddInfo}&accountName=${encodedAccountName}`;
  }
};
