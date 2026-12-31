// عدّل القيم دي بس (من Deploy > Manage deployments في Apps Script). الرابط لازم ينتهي بـ /exec
window.CFG = {
  API: "https://script.google.com/macros/s/AKfycbyQUYte164gefTmc57OLYNTcY3xs_No3AFb3Tc_m1N75kJP4KyxppXydyFQpGa5k3XiFQ/exec",        // حط هنا رابط الـ Deploy بتاع النسخة الجديدة (لازم ينتهي بـ /exec)
  TABS: [         // تبويبات إضافية بتتفتح جوه التطبيق (مقارنة نوع 1، نوع 2...)
    // { id: "gof", name: "مقارنة بطولة GOF", sub: "نوع 1", url: "https://script.google.com/macros/s/.../exec?page=gof" }
  ]
};
