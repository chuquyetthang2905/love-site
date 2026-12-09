/**
 * ============================================================
 * CẤU HÌNH CÁ NHÂN HÓA — CHỈ CẦN SỬA FILE NÀY LÀ ĐỦ! 💖
 * ============================================================
 * Bạn có thể đổi tên người yêu, ngày kỷ niệm, lời nhắn khen tặng,
 * và thay các file ảnh trong thư mục html/assets/images/ bằng ảnh thật của hai bạn.
 */

window.LOVE_CONFIG = {
  // Tên hiển thị của người yêu & của bạn
  herName: "Em Bé Đáng Yêu",
  yourName: "Anh",

  // Ngày bắt đầu yêu nhau (YYYY-MM-DD) để hiển thị bộ đếm ngày bên nhau
  startDate: "2025-02-14",

  // Các dòng chữ gõ tự động ở phần đầu trang
  typingMessages: [
    "Chào mừng công chúa nhỏ đến với góc riêng anh làm cho em ✨",
    "Hôm nay em đã đủ xinh đẹp rồi, nhưng vẫn xứng đáng được khen thêm 1000 lần nữa 💖",
    "Bất cứ lúc nào em mệt, cứ vào đây nhận ôm và lời ngọt ngào nhé 🫂",
    "Cảm ơn em vì đã xuất hiện và làm thế giới của anh rực rỡ hơn 🌸"
  ],

  // Nội dung bức thư bí mật khi mở phong bì đầu tiên
  openingLetter: {
    title: "Gửi cô gái tuyệt vời nhất của anh 💌",
    body: "Anh đã lén làm trang web nho nhỏ này chỉ dành riêng cho em. Mỗi nút bấm ở đây đều giấu một chút bất ngờ, một lời khen thật lòng, và rất nhiều thương nhớ anh gửi tặng em. Chúc em bé của anh lúc nào cũng cười thật tươi nhé!"
  },

  // Bộ sưu tập lời khen & lời yêu thương trong Hũ Khen Tặng (có thể thêm bao nhiêu tùy thích!)
  compliments: [
    { tag: "Xinh đẹp", text: "Không cần nắng, chỉ cần em cười là cả ngày hôm nay của anh đã sáng bừng rồi ☀️💖" },
    { tag: "Đáng yêu", text: "Bác sĩ bảo anh bị thiếu vitamin, hóa ra là thiếu vitamin Em đó 🍓✨" },
    { tag: "Dịu dàng", text: "Giọng nói của em là bản nhạc chữa lành hay nhất mà anh từng nghe 🎵🌷" },
    { tag: "Đặc biệt", text: "Giữa hàng tỷ người trên trái đất, anh vẫn thấy mình may mắn nhất vì gặp được em 🌍💘" },
    { tag: "Khen nhẹ", text: "Hôm nay em xinh quá mức quy định rồi đó, đề nghị phạt một cái ôm thật chặt! 🫂💗" },
    { tag: "Thương em", text: "Dù hôm nay có hơi mệt một chút thì cũng không sao đâu, em đã làm rất tốt rồi. Có anh ở đây nè 🤍" },
    { tag: "Ngọt ngào", text: "Trà sữa 100% đường cũng không ngọt bằng một tin nhắn của em 🧋💕" },
    { tag: "Bí mật", text: "Anh hay lén mỉm cười một mình mỗi khi nghĩ đến mấy biểu cảm dễ thương của em đó 🤭✨" },
    { tag: "Chân thành", text: "Cảm ơn em vì luôn kiên nhẫn, ấm áp và mang lại thật nhiều bình yên cho anh 🌸" },
    { tag: "Lãng mạn", text: "Nếu mỗi lần nhớ em là một ngôi sao, chắc bầu trời đêm nay không còn chỗ trống mất 🌙⭐" },
    { tag: "Siêu cấp cute", text: "Cảnh báo: Mức độ dễ thương của em đang vượt ngưỡng an toàn cho trái tim anh! 🚨💓" },
    { tag: "Nhắc nhở", text: "Nhớ uống đủ nước, ăn ngoan và ngủ sớm nhé công chúa của anh 💧🧸" },
    { tag: "Tự hào", text: "Anh cực kỳ tự hào về em — cô gái vừa thông minh, vừa tốt bụng lại vừa đáng yêu hết phần thiên hạ 👑💖" },
    { tag: "Hứa hẹn", text: "Sau này đi đâu anh cũng muốn nắm tay em đi cùng, ăn thật nhiều món ngon và chụp thật nhiều ảnh đẹp 📸🌈" },
    { tag: "Bất ngờ", text: "Voucher đặc biệt: Chụp màn hình này gửi anh để đổi ngay 1 ly trà sữa + 1 cái ôm siêu to khổng lồ! 🎟️🧋" },
    { tag: "Êm dịu", text: "Chỉ cần ở cạnh em, chẳng cần làm gì to tát anh cũng thấy hạnh phúc ngập tràn rồi ☁️💞" },
    { tag: "Tỏa sáng", text: "Em không cần phải cố giống ai cả, vì phiên bản là chính em đã quá tuyệt vời rồi ✨🦋" },
    { tag: "Yêu thương", text: "Thương em từ lúc bình minh vừa lên cho tới tận khi em ngủ say 🌅🌙💖" }
  ],

  // Quà bí mật mở khóa sau khi rút đủ 5 lời nhắn
  secretUnlock: {
    requiredCount: 5,
    title: "🎉 Em đã mở khóa Kho Báu Bí Mật!",
    message: "Chúc mừng em bé đã thu thập đủ 5 lời yêu thương! Phần thưởng của em là: Một buổi hẹn hò do em toàn quyền chọn món, chọn chỗ đi chơi, còn anh lo từ A đến Z (kèm chụp 100 tấm ảnh xinh cho em) 💖📸✨"
  },

  // Thư viện ảnh cute (bạn có thể thay src bằng ảnh thật trong html/assets/images/photo1.jpg...)
  photos: [
    {
      src: "assets/images/cute-bears.svg",
      title: "Hai đứa mình nè 🧸💖",
      caption: "Lúc nào cũng dính lấy nhau như hai bé gấu này nhé!",
      secretNote: "Bí mật: Anh luôn thấy lòng ấm áp hẳn lên mỗi lần được nắm tay em 🤍"
    },
    {
      src: "assets/images/cute-bunny.svg",
      title: "Tặng em bó hoa xinh 🌷🐰",
      caption: "Hoa đẹp nhưng vẫn thua nụ cười của em một bậc!",
      secretNote: "Bí mật: Em cười lên là đẹp nhất thế gian luôn đó, đừng quên cười thật nhiều nha ✨"
    },
    {
      src: "assets/images/cute-kittens.svg",
      title: "Đêm đầy sao cùng em 🌙🐱",
      caption: "Ngắm sao cùng em là điều bình yên nhất trên đời.",
      secretNote: "Bí mật: Ước nguyện mỗi tối của anh đều có tên em ở trong đó 🌠"
    },
    {
      src: "assets/images/cute-gift.svg",
      title: "Món quà nhỏ cho em 🎁🌸",
      caption: "Mỗi ngày bên em đều là một món quà bất ngờ.",
      secretNote: "Bí mật: Cảm ơn em vì đã chọn ở bên anh. Anh thương em nhiều hơn lời nói có thể diễn tả 💘"
    },
    {
      src: "assets/images/cute-cloud.svg",
      title: "Chuyến du hành trên mây ☁️🌈",
      caption: "Cùng nhau đi qua thật nhiều bầu trời xanh nhé!",
      secretNote: "Bí mật: Dù mưa hay nắng, anh vẫn luôn là chiếc ô nhỏ che chở cho em ☂️💗"
    },
    {
      src: "assets/images/cute-tea.svg",
      title: "Góc trà sữa chữa lành 🧋🍓",
      caption: "Mệt thì nghỉ một chút, để anh nạp ngọt cho em!",
      secretNote: "Bí mật: Bất cứ khi nào em thèm đồ ngon, cứ nhắn anh liền nhé 🍰💕"
    }
  ],

  // Các từ khóa nhỏ bay ra khi chạm/click vào màn hình
  clickWords: [
    "Xinh quá! ✨",
    "Thương em 💖",
    "Đáng yêu xỉu 🧸",
    "Công chúa nhỏ 👑",
    "Ngọt ngào 🍓",
    "Mãi bên nhau 🌸",
    "Em là nhất 💘",
    "Cười lên nào ☀️"
  ]
};
