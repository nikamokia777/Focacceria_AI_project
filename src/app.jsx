// src/app.jsx — the PriceCheck website (Focacceria).
// This is the source; it is compiled to public/app.js (plain JavaScript) before uploading.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ── Texts ────────────────────────────────────────────────────────────────────

const T = {
  ka: {
    appSub: "PriceCheck",
    navMain: "მთავარი",
    navDashboard: "დეშბორდი",
    tabs: { products: "პროდუქტები", semi: "ნახევარფაბრიკატები", distributors: "დისტრიბუცია", bazaar: "ბაზარი", orders: "შეკვეთები", storage: "საწყობი", report: "რეპორტი", mistakes: "შეცდომები", debts: "ვალები", history: "ისტორია" },
    sync: { ok: "✓ სინქრ.", saving: "ინახება…", error: "⚠ კავშირი" },
    search: "ძებნა…",
    searchProduct: "პროდუქტის ძებნა…",
    allCats: "ყველა კატეგ.",
    allSuppliers: "ყველა მომწ.",
    allTypes: "ყველა ტიპი",
    all: "ყველა",
    typeDistributor: "დისტრიბუცია",
    typeBazaar: "ბაზარი",
    add: "+ დამატება",
    csv: "↓ CSV",
    edit: "რედაქტირება",
    col: { n: "#", cat: "კატ.", name: "დასახელება", code: "rs.ge კოდი", supplier: "მომწოდებელი", contact: "კონტაქტი", size: "ზომა", netSize: "ზომა (ნეტო)", price: "ფასი ₾", unitPrice: "ერთეულის ფასი", comment: "კომ." },
    kpi: {
      products: "პროდუქტი", suppliers: "მომწოდებელი", avgPrice: "საშ. ფასი", alternatives: "ალტერნატივა",
      priceKnown: "ფასი ცნობ.", priceUnknown: "ფასი უცნობ.",
      open: "ღია შეცდომა", sentToDistributor: "გაგზავნილი მომწ.", resolved: "მოგვარებული", openAmount: "ღია თანხა",
      total: "სულ ჩანაწერი", approved: "დადასტურებული", sentToAccountant: "ბუღალტერთან გაგზ.", ordersReceived: "მიღებული შეკვეთა",
    },
    noProducts: "პროდუქტები არ მოიძებნა",
    noProductsYet: "პროდუქტები ჯერ არ არის — დაამატეთ „+ დამატება“-თი.",
    noSuppliers: "მომწოდებლები ჯერ არ არის",
    bazaarEmpty: "ბაზრის მომწოდებლები ჯერ არ არის — დაამატეთ „+ დამატება“-თი.",
    alt: "ალტ.",
    bazaarTag: "ბაზარი",
    // orders
    order: "შეკვეთა",
    clear: "გასუფთავება",
    clearConfirm: "გავასუფთავოთ მთელი შეკვეთა?",
    orderEmpty: "პროდუქტი არ არის დამატებული",
    orderHint: "დააჭირეთ „+“-ს პროდუქტის დასამატებლად, ან თანამშრომელმა დაწეროს სია Telegram-ის ჯგუფში.",
    positions: (n) => `${n} პოზ.`,
    qty: "რაოდ.",
    unit: "ერთ.",
    commentPh: "კომენტ…",
    whatsappTo: (s) => `WhatsApp — ${s}`,
    noPhone: "ნომერი არ არის — WhatsApp-ში კონტაქტს თავად აირჩევთ",
    received: "📦 მივიღე — ისტორიაში გადატანა",
    receivedConfirm: (s) => `${s}: პროდუქტები მიღებულია? ისინი ისტორიაში გადავა.`,
    sentAt: (d) => `✓ გაგზავნილია ${d}`,
    resend: "შეიცვალა — გააგზავნეთ ხელახლა",
    estTotal: "სავარაუდო ჯამი",
    fromTelegram: "Telegram",
    deleted: "წაშლილი პროდუქტი",
    // mistakes / history
    waybillNo: (n) => `ზედნადები № ${n}`,
    checkedBy: "შეამოწმა",
    reason: "მიზეზი",
    noReason: "მიზეზი ჯერ არ არის დაწერილი",
    lines: (n) => `პოზიციები (${n})`,
    sendDistributor: "მომწოდებელთან გაგზავნა",
    sendAccountant: "ბუღალტერთან გაგზავნა",
    sendAgain: "ხელახლა გაგზავნა",
    markResolved: "✓ მოგვარებულია",
    reopen: "↩ ხელახლა გახსნა",
    resolveConfirm: "მოინიშნოს მოგვარებულად? გადავა ისტორიაში.",
    mistakesEmpty: "შეცდომები არ არის 🎉",
    historyEmpty: "ისტორია ცარიელია",
    status: { approved: "დადასტურებული", rejected: "ღია", resolved: "მოგვარებული შეცდომა", received: "მიღებული შეკვეთა" },
    allStatuses: "ყველა სტატუსი",
    orderReceivedTitle: (s) => `შეკვეთა მიღებულია — ${s}`,
    receivedFromOrder: "შეკვეთიდან მიღებული",
    distributorSent: (d) => `✓ მომწოდებელს გაეგზავნა ${d}`,
    accountantSent: (d) => `✓ ბუღალტერს გაეგზავნა ${d}`,
    lineStatus: { ok: "ემთხვევა", high: "ძვირი", low: "იაფი", unknown: "ბაზაში არ არის", noprice: "ფასი არ არის" },
    base: "ბაზა",
    // debts
    debtsTitle: "ვალები",
    debtsSoon: "ეს განყოფილება მალე დაემატება.",
    // product form
    newProduct: "ახალი პროდუქტი",
    editProduct: "პროდუქტის რედაქტირება",
    f: {
      type: "ტიპი", category: "კატეგორია", name: "დასახელება", nameRs: "დასახელება rs.ge-ზე", code: "rs.ge კოდი",
      supplier: "მომწოდებელი", contactName: "საკონტაქტო პირი", phone: "ტელეფონი (WhatsApp)", size: "ზომა", netSize: "ზომა (ნეტო)",
      price: "ფასი ₾", altSupplier: "ალტ. მომწოდებელი", comment: "კომენტარი",
    },
    nameRequired: "დასახელება აუცილებელია",
    delete: "წაშლა",
    deleteConfirm: (n) => `წავშალოთ „${n}“?`,
    cancel: "გაუქმება",
    save: "შენახვა",
    saved: "✓ შენახულია",
    saveFailed: "შენახვა ვერ მოხერხდა. სცადეთ თავიდან.",
    // settings
    settings: "პარამეტრები",
    accountant: "ბუღალტერი",
    accountantPhone: "ბუღალტრის WhatsApp ნომერი",
    accountantHint: "დადასტურებული ზედნადები ამ ნომერზე იგზავნება ისტორიიდან.",
    language: "ენა",
    systemStatus: "სისტემის მდგომარეობა",
    statusLabels: { storage: "მონაცემთა საცავი", telegramBot: "Telegram ბოტი", rsgeLogin: "rs.ge კავშირი", gemini: "ფოტოს ამოკითხვა (Gemini)", ceoRegistered: "დირექტორი დარეგისტრირებულია", passwordSet: "პაროლი დაყენებულია" },
    botHelp: "Telegram ბოტის ბრძანებები",
    botHelpText: [
      "ჯგუფში: ზედნადების ფოტო ან ნომერი — შემოწმება",
      "ჯგუფში: სია, თითო პროდუქტი ცალკე ხაზზე (მაგ. „რუკოლა 2კგ“) — შეკვეთაში დამატება",
      "დირექტორის პირად ჩატში: /password ახალი_პაროლი — საიტის პაროლის შეცვლა",
      "ნებისმიერ ჯგუფში: /chatid — ჯგუფის ID",
    ],
    logout: "გამოსვლა",
    close: "დახურვა",
    // login
    loginTitle: "შესვლა",
    password: "პაროლი",
    login: "შესვლა",
    wrongPassword: "პაროლი არასწორია",
    tooMany: "ძალიან ბევრი მცდელობა — სცადეთ 15 წუთში",
    notSet: "პაროლი ჯერ არ არის დაყენებული. დირექტორმა ბოტს პირად ჩატში უნდა გაუგზავნოს: /password ახალი_პაროლი",
    connError: "კავშირის შეცდომა — სცადეთ თავიდან",
    loading: "იტვირთება…",
    stock: {
      search: "პროდუქტის ძებნა…",
      all: "ყველა", low: "იწურება", withMin: "მინიმუმით", allStores: "ყველა საწყობი", onlyDiff: "მხოლოდ სხვაობით", onlySame: "მხოლოდ ემთხვევა",
      prioNames: { red: "მაღალი პრიორიტეტი", yellow: "საშუალო პრიორიტეტი", cyan: "დაბალი პრიორიტეტი" },
      refresh: "↻ განახლება",
      views: { compare: "შედარება", syrve: "Syrve", my: "MyStorage" },
      col: { prio: "პრიორიტეტი", name: "პროდუქტი", syrve: "Syrve", min: "მინიმუმი", inv: "ინვენტ. სხვაობა", status: "სტატუსი", diff: "სხვაობა", same: "ემთხვევა" },
      kpi: { products: "პროდუქტი", low: "იწურება", lastInv: "ბოლო ინვენტარიზაცია", asOf: "Syrve განახლდა", endOfDay: "ნაშთი დღის ბოლოს",
        match: "Syrve ↔ MyStorage", since: (d) => `MyStorage ${d}-დან` },
      today: "დღეს", yesterday: "გუშინ", date: "თარიღი",
      pastNote: "წარსული დღე: Syrve-ს ნაშთი ამ დღის ბოლოს (როგორც Syrve Office-ის „Stock balance“). MyStorage, მინიმუმი და შეტყობინებები მხოლოდ დღევანდელზეა.",
      noInv: "2 თვეში არ ყოფილა",
      invDoc: (n, c) => `${n ? "№ " + n + " · " : ""}${c} პოზიციაში სხვაობა`,
      myHint: "MyStorage — ჩვენი საწყობი. ახალი რიცხვის ჩაწერა ხელით ცვლილებაა: ისტორიაში ინახება (როდის, რა იყო, რა გახდა).",
      diffHint: "MyStorage − Syrve (ყველა საწყობი ერთად).",
      sameHint: "✓ — MyStorage და Syrve ერთნაირია; ✗ — განსხვავდება.",
      sameYes: "ემთხვევა", sameNo: "არ ემთხვევა",
      notStarted: "MyStorage ჯერ არ დაწყებულა — ის პირველი Excel-ის ინვენტარიზაციით იწყება.",
      minHint: "როცა MyStorage (თუ პროდუქტი ჯერ არ ითვლება — Syrve) მინიმუმამდე ჩამოვა, ბოტი Telegram-ის ჯგუფში შეტყობინებას გაგზავნის.",
      alarm: { open: "🔔 გაგზავნილია", approved: "✅ შეკვეთილი", rejected: "❌ უარყოფილი", low: "იწურება" },
      linked: "შეკვეთაში:", autoLinked: "ავტომ.", noLink: "PriceCheck-თან არ არის დაკავშირებული",
      autoOpt: "— ავტომატურად —", unlinkOpt: "— არ დაკავშირდეს —", changeLink: "შეცვლა",
      noGroup: "Telegram-ის ჯგუფი ჯერ უცნობია — დაწერეთ ნებისმიერი შეტყობინება თანამშრომლების ჯგუფში, რომ ბოტმა დაიმახსოვროს.",
      invError: "ინვენტარიზაციის მონაცემი ვერ წავიკითხე: ",
      error: "Syrve-დან მონაცემი ვერ მივიღე: ",
      showing: (a, b) => `ნაჩვენებია ${a} / ${b} — დააზუსტეთ ძებნა`,
      empty: "პროდუქტები არ მოიძებნა",
      my: {
        open: "მოძრაობები",
        kpi: { start: "MyStorage დაიწყო", startNote: "პირველი ინვენტარიზაციით", notStarted: "ჯერ არ დაწყებულა", counted: "ითვლება", lastTake: "ბოლო ინვენტარიზაცია", unlinked: "დაუკავშირებელი ზედნადების ხაზი" },
        show: "ნახვა",
        startTitle: "MyStorage-ის დასაწყებად:",
        startSteps: ["„⬇ Excel“ — ჩამოტვირთეთ ფაილი (ყველა პროდუქტი, Syrve-ს რაოდენობით).", "დათვლისას შეავსეთ სვეტი „ფაქტიური“ (ცარიელი = არ დათვლილა).",
          "„⬆ ინვენტარიზაციის ატვირთვა“ — აირჩიეთ ფაილი (ჩვენი ⬇ Excel ან Syrve-ის ინვენტარიზაციის ფორმა), დათვლის თარიღი და „გახსნამდე“ / „დახურვის შემდეგ“."],
        syrveError: "Syrve-დან გაყიდვები / ჩამოწერები ვერ წავიკითხე: ",
        export: "Excel", import: "ინვენტარიზაციის ატვირთვა", history: "ისტორია",
        onlyCounted: "მხოლოდ დათვლილი", onlyNot: "ჯერ არ ითვლება",
        parts: { base: "ინვენტარიზაციით", in: "+ ზედნადები", buy: "+ ბაზარი", cook: "± მომზადება", sale: "− გაყიდვა", wo: "− ჩამოწერა", edit: "± ხელით" },
        subs: { stock: "ნაშთი", buys: "ბაზარი", cooks: "მომზადებული" },
        unlinkedTg: (n) => `Telegram-ის ${n} ხაზი ვერ ვიცანი — დააკავშირეთ „ბაზარში“ / „მომზადებულში“.`,
        col: { lastIn: "ბოლო შემოსვლა", date: "თარიღი", move: "მოძრაობა", detail: "დეტალი", change: "ცვლილება", after: "ნაშთი", product: "პროდუქტი",
          counted: "ფაქტიური", diff: "სხვაობა", file: "ფაილი", rows: "ხაზი", take: "ინვენტარიზაცია", other: "იყო", confirmed: "დადასტურდა",
          was: "იყო", now: "გახდა", waybill: "ზედნადები", seller: "მომწოდებელი", rsName: "rs.ge დასახელება", qty: "რაოდ.", exp: "ვადა" },
        kinds: { start: "ინვენტარიზაცია", in: "ზედნადები", buy: "ბაზარი", cook: "მომზადდა", used: "მომზადებაში", sale: "გაყიდვა", wo: "ჩამოწერა", edit: "ხელით" },
        moveNote: { start: "საწყისი ნაშთი (დათვლილი)", sale: "Syrve: დღის გაყიდვები რეცეპტით", wo: "Syrve: ჩამოწერის აქტები",
          semiSale: "დღის გაყიდვები — ნ/ფ თვითონ (Syrve-ის ინგრედიენტების ნაცვლად)" },
        usedFor: (n) => `${n}-ის მოსამზადებლად`,
        how: { size: "ზომით", learned: "Syrve-დან", pc: "1:1", unit: "" },
        warn: (n) => `⚠ ${n} ზედნადების ხაზი ერთეულში ვერ გადავიყვანე და არ ითვლება — შეავსეთ „ზომა (ნეტო)“ პროდუქტებში.`,
        warnLine: "ერთეულში ვერ გადავიყვანე — შეავსეთ „ზომა (ნეტო)“ პროდუქტებში",
        period: "პერიოდი:", noMoves: "ამ პერიოდში მოძრაობა არ არის.", notStartedItem: "MyStorage ჯერ არ დაწყებულა — მოძრაობები პირველი ინვენტარიზაციის შემდეგ ჩანს.",
        fromTake: (d) => `ინვენტარიზაცია ${d}`,
        prods: "PriceCheck-ის პროდუქტები, რომელთა დადასტურებული ზედნადებებიც აქ ემატება:", noProds: "პროდუქტი არ არის დაკავშირებული — ზედნადებები არ ემატება.",
        add: "+ პროდუქტი", remove: "მოხსნა", noCode: "კოდი არ აქვს",
        missSyrve: "სხვაობა Syrve-სთან", missMy: "სხვაობა MyStorage-სთან",
        takeOf: (d, m) => `ინვენტარიზაცია ${d} (${m})`,
        modes: { open: "გახსნამდე", close: "დახურვის შემდეგ" },
        confirm: "დადასტურება", confirmAll: "ყველას დადასტურება", fix: "= ფაქტიური",
        fixHint: "MyStorage-ს ხელით ასწორებს დათვლილ რაოდენობაზე (ისტორიაში ჩაიწერება) და ხაზს ადასტურებს.",
        unlinkedTitle: "დადასტურებული ზედნადებების ხაზები, რომლებიც არც ერთ პროდუქტს არ ემატება",
        unlinkedNote: "დააკავშირეთ: საწყობის პროდუქტზე ▸ → „+ პროდუქტი“ (PriceCheck-ის პროდუქტს სწორი კოდი და მომწოდებელი უნდა ჰქონდეს).",
        hist: { takes: "ინვენტარიზაციები", noTakes: "ჯერ არ ატვირთულა", archived: "დადასტურებული სხვაობები", noArchived: "ჯერ არაფერი", edits: "ხელით ცვლილებები", noEdits: "ჯერ არაფერი" },
        startTag: "დასაწყისი", importedAt: "აიტვირთა", del: "წაშლა",
        missRows: (n) => `${n} ხაზი ვერ ვიცანი`,
        deleteFirst: "ეს პირველი ინვენტარიზაციაა — წაშლის შემდეგ MyStorage თავიდან დაიწყება (ხელით ცვლილებებიც წაიშლება). წავშალო?",
        deleteOne: (d) => `წავშალო ინვენტარიზაცია ${d}?`,
        importTitle: "ინვენტარიზაციის ატვირთვა",
        importFirst: "პირველი ინვენტარიზაცია: დათვლილი რაოდენობა გახდება MyStorage-ის საწყისი ნაშთი. ჩვენს ⬇ Excel-ში ცარიელი „ფაქტიური“ = პროდუქტი ჯერ არ ითვლება; Syrve-ის ინვენტარიზაციის ფორმაში ცარიელი = 0.",
        importLater: "MyStorage არ შეიცვლება — ნახავთ სხვაობებს Syrve-სთან და MyStorage-სთან ცალ-ცალკე; „დადასტურება“ მათ ისტორიაში გადაიტანს.",
        file: "Excel-ის ფაილი", countDay: "დათვლის თარიღი", readRows: (a, b) => `წაკითხულია ${a} ხაზი, დათვლილი — ${b}`,
        formNote: (n) => `Syrve-ის ინვენტარიზაციის ფორმა (${n} ფურცელი) — ცარიელი „ფაქტიური ნაშთი“ = 0.`,
        dateFromFile: "თარიღი ფაილიდან აიღო — საჭიროების შემთხვევაში შეცვალეთ.", fileKept: "ფაილი ინვენტარიზაციასთან ერთად შეინახება.", download: "ჩამოტვირთვა",
        cancel: "გაუქმება", doImport: "ატვირთვა",
        note: "MyStorage = ინვენტარიზაცია + Telegram-ში დადასტურებული ზედნადებები + ბაზარი („მივიღეთ:“) ± მომზადებული ნახევარფაბრიკატები („მოვამზადეთ:“ — ემატება, მისი ინგრედიენტები აკლდება) − Syrve-ის გაყიდვები (რეცეპტით; ჩვენ მიერ თვლილი ნ/ფ აკლდება თვითონ) − Syrve-ის ჩამოწერის აქტები ± ხელით ცვლილებები.",
        tg: {
          periods: { week: "კვირა", month: "თვე", year: "წელი" }, prevNote: "შედარება — წინა იგივე სიგრძის პერიოდთან",
          kpi: { buys: "შესყიდვა", spent: "დაიხარჯა", vsPrev: "წინასთან:", products: "პროდუქტი", batches: "მომზადება", cookCost: "თვითღირებულება", semis: "ნ/ფ მომზადდა" },
          col: { bought: "შეძენილი", spent: "თანხა", avg: "საშ. ფასი", prev: "წინა პერიოდი", change: "ცვლილება", by: "ვინ", written: "ჩატში ეწერა", unitPrice: "ერთეულის ფასი",
            kind: "ტიპი", link: "რომელი პროდუქტია", cooked: "მომზადდა", costUnit: "თვითღირ. ერთეულზე", shelf: "ვარგისიანობა", lastBatch: "ბოლო მომზადება",
            ingredient: "ინგრედიენტი", used: "გამოყენდა", cost: "ღირებულება", priceFrom: "ფასი საიდან" },
          kinds: { buy: "ბაზარი", cook: "მომზადება" },
          src: { buy: "ბაზარი", wb: "ზედნადები", cook: "ჩვენი ნ/ფ", syrve: "Syrve-ის თვითღირებულება" },
          unlinkedTitle: "Telegram-ის ხაზები, რომლებიც ვერ ვიცანი", unlinkedNote: "აირჩიეთ პროდუქტი — ეს სახელი დაიმახსოვრება და შემდეგში ბოტი თავად იცნობს.",
          noUnit: "ერთეული ვერ გადავიყვანე — წაშალეთ და ჩატში თავიდან დაწერეთ პროდუქტის ერთეულში.",
          del: "წაშლა", deleteOne: "წავშალო ეს ჩანაწერი? MyStorage-ში აღარ ჩაითვლება.",
          noBuys: "ამ პერიოდში ბაზრიდან შესყიდვა არ არის.", noBatches: "ამ პერიოდში არ მომზადებულა.", noRecipe: "Syrve-ში რეცეპტი არ აქვს — ინგრედიენტები არ აკლდება.",
          noPrice: "ფასი არ ვიცით", days: "დღე", exp: "ვადა",
          shelfHint: "ვარგისიანობა დღეებში — ერთხელ ჩაწერეთ, ყველა შემდეგ მომზადებაზე ვრცელდება შეცვლამდე.",
          pending: (n) => `Syrve-დან ${n} ინგრედიენტის თვითღირებულება იკითხება…`, costError: "Syrve-ის თვითღირებულება ვერ წავიკითხე: ",
          buysNote: "Telegram: „მივიღეთ:“ — თითო ხაზზე პროდუქტი, რაოდენობა და გადახდილი თანხა (მაგ. „პომიდორი 3 კგ 18₾“). ფასი = თანხა ÷ რაოდენობა.",
          cooksNote: "Telegram: „მოვამზადეთ:“ — თითო ხაზზე ნახევარფაბრიკატი და რაოდენობა. თვითღირებულება = რეცეპტი × ჩვენი ბოლო შესყიდვის ფასი (ბაზარი / ზედნადები), სადაც არ გვაქვს — Syrve-ის.",
        },
        xl: { sheet: "ინვენტარიზაცია", name: "პროდუქტი", group: "ჯგუფი", unit: "ერთეული", counted: "ფაქტიური" },
        errors: { no_header: "ფაილში ვერ ვიპოვე სვეტი „ფაქტიური“.", xlsx: "Excel-ის ბიბლიოთეკა ვერ ჩაიტვირთა — შეამოწმეთ ინტერნეტი.",
          no_rows: "ფაილში დათვლილი რაოდენობა ვერ ვიპოვე (სვეტი „ფაქტიური“ ცარიელია ან პროდუქტები ვერ ვიცანი).",
          bad_day: "დათვლის თარიღი არასწორია.", before_start: "ეს თარიღი MyStorage-ის დაწყებამდეა.", not_latest: "მხოლოდ ბოლო ინვენტარიზაცია იშლება.",
          no_start: "ჯერ ატვირთეთ პირველი ინვენტარიზაცია (MyStorage → ⬆).", bad_number: "რიცხვი არასწორია.", not_found: "ვერ მოიძებნა.",
          bad_file: "ფაილი ვერ შევინახე." },
      },
    },
    semi: {
      search: "ნახევარფაბრიკატის ძებნა…", kg: "კგ", semiTag: "ნ/ფ", total: "სულ",
      kpi: { items: "ნახევარფაბრიკატი", withRecipe: "რეცეპტით", pending: "ფასები იკითხება" },
      pendingNote: "Syrve-დან თვითღირებულებები ნაწილ-ნაწილ იკითხება", error: "Syrve-დან მონაცემი ვერ მივიღე: ",
      col: { name: "ნახევარფაბრიკატი", unit: "ერთ.", norm: "ნორმა", output: "სულ გამოსავალი", recipeCost: "რეცეპტის თვითღირებულება", perUnitRow: "1 ერთეულზე", perKgRow: "1 კგ-ზე",
        sku: "SKU", product: "პროდუქტი", gross: "ბრუტო (ერთ.)", grossKg: "ბრუტო, კგ", cold: "ცივი დამუშ. დანაკარგი", netKg: "ნეტო, კგ", heat: "თერმ. დამუშ. დანაკარგი",
        outKg: "გამოსავალი, კგ", cost: "თვითღირ., ₾", perUnit: "ფასი ერთეულზე", perKg: "ფასი 1 კგ-ზე" },
      norm: "ნორმა", output: "სულ გამოსავალი", writeoff: "ჩამოწერის მეთოდი", cost: "თვითღირებულება", validFrom: "რეცეპტი მოქმედებს",
      writeoffNames: { ingredients: "ინგრედიენტების ჩამოწერა", product: "თავად ნახევარფაბრიკატის ჩამოწერა" },
      subOf: (name, out, unit) => `${name} — რეცეპტი ${out} ${unit}-ზე`,
      noRecipe: "რეცეპტი არ აქვს", noRecipeLong: "Syrve-ში ამ ნახევარფაბრიკატს დღეს მოქმედი რეცეპტი არ აქვს.",
      empty: "ნახევარფაბრიკატი არ მოიძებნა",
      note: "Syrve-დან: ნახევარფაბრიკატები და მათი დღეს მოქმედი რეცეპტები, Syrve-ის თვითღირებულებით (როგორც მენიუში). დააჭირეთ — რეცეპტი; ▸ ინგრედიენტზე — მისი რეცეპტი.",
    },
    report: {
      title: "საქონლის ხარჯი",
      presets: { today: "დღეს", yesterday: "გუშინ", week: "ეს კვირა", month: "ეს თვე", lastMonth: "წინა თვე" },
      from: "დან", to: "მდე",
      kpi: { cost: "ხარჯი, თვითღირებულება", items: "პროდუქტი", days: "დღე გაყიდვებით", perDay: "საშუალოდ დღეში" },
      search: "პროდუქტის ძებნა…", allGroups: "ყველა ჯგუფი", type: "ტიპი",
      kinds: { all: "ყველა ტიპი", goods: "ნედლეული", semi: "ნახევარფაბრიკატი (ნ/ფ)", other: "სხვა" },
      sortBy: "დალაგება", sorts: { most: "ყველაზე მეტი ხარჯი", least: "ყველაზე ნაკლები ხარჯი", costMost: "ყველაზე ძვირი ხარჯი", costLeast: "ყველაზე იაფი ხარჯი" },
      col: { name: "პროდუქტი", group: "ჯგუფი", unit: "ერთ.", qty: "ხარჯი", cost: "თვითღირებულება", avg: "საშუალოდ დღეში", share: "წილი" },
      semiTag: "ნ/ფ", totalRow: (n) => `სულ · ${n} პროდუქტი`,
      empty: "ამ პერიოდში ხარჯი არ არის",
      error: "Syrve-დან მონაცემი ვერ მივიღე: ",
      note: "Syrve-ის „საქონლის ხარჯი“ (Product COST): რამდენი წაიღო გაყიდვებმა რეცეპტით. საშუალო დღეში = ხარჯი ÷ დღეები გაყიდვებით. სვეტის სათაურზე დაჭერით — დიდიდან პატარისკენ / პატარიდან დიდისკენ. პროდუქტზე დაჭერით — შევსებები და კერძები.",
      det: {
        restocks: "შევსება (მომწოდებლის ზედნადები)", dishes: "სად დაიხარჯა (კერძები)",
        col: { day: "თარიღი", num: "ზედნადები №", supplier: "მომწოდებელი", qty: "რაოდენობა", price: "ფასი", sum: "თანხა", dish: "კერძი", used: "ხარჯი", cost: "თვითღირებულება", share: "წილი" },
        restockTotal: (n, q) => `სულ ${n} შევსება · ${q}`, usedTotal: "სულ",
        noRestocks: "ამ პერიოდში შევსება არ ყოფილა", noDishes: "ამ პერიოდში ხარჯი არ არის",
        error: "ვერ წავიკითხე: ", close: "დახურვა",
      },
    },
  },
  en: {
    appSub: "PriceCheck",
    navMain: "Main",
    navDashboard: "Dashboard",
    tabs: { products: "Products", semi: "Semi-finished", distributors: "Distributors", bazaar: "Bazaar", orders: "Orders", storage: "Storage", report: "Report", mistakes: "Mistakes", debts: "Debts", history: "History" },
    sync: { ok: "✓ Synced", saving: "Saving…", error: "⚠ Offline" },
    search: "Search…",
    searchProduct: "Search products…",
    allCats: "All categories",
    allSuppliers: "All suppliers",
    allTypes: "All types",
    all: "All",
    typeDistributor: "Distributor",
    typeBazaar: "Bazaar",
    add: "+ Add",
    csv: "↓ CSV",
    edit: "Edit",
    col: { n: "#", cat: "Cat.", name: "Name", code: "rs.ge code", supplier: "Supplier", contact: "Contact", size: "Size", netSize: "Net size", price: "Price ₾", unitPrice: "Unit price", comment: "Note" },
    kpi: {
      products: "Products", suppliers: "Suppliers", avgPrice: "Avg. price", alternatives: "Alternatives",
      priceKnown: "Price known", priceUnknown: "Price unknown",
      open: "Open mistakes", sentToDistributor: "Sent to supplier", resolved: "Resolved", openAmount: "Open amount",
      total: "Total records", approved: "Approved", sentToAccountant: "Sent to accountant", ordersReceived: "Orders received",
    },
    noProducts: "No products found",
    noProductsYet: "No products yet — add one with “+ Add”.",
    noSuppliers: "No suppliers yet",
    bazaarEmpty: "No bazaar suppliers yet — add one with “+ Add”.",
    alt: "Alt.",
    bazaarTag: "Bazaar",
    order: "Order",
    clear: "Clear",
    clearConfirm: "Clear the whole order?",
    orderEmpty: "No products added",
    orderHint: "Tap “+” to add a product, or let an employee write the list in the Telegram group.",
    positions: (n) => `${n} item${n === 1 ? "" : "s"}`,
    qty: "Qty",
    unit: "Unit",
    commentPh: "Note…",
    whatsappTo: (s) => `WhatsApp — ${s}`,
    noPhone: "No number saved — you will pick the contact in WhatsApp",
    received: "📦 Received — move to History",
    receivedConfirm: (s) => `${s}: goods received? They will move to History.`,
    sentAt: (d) => `✓ Sent ${d}`,
    resend: "Changed — send again",
    estTotal: "Estimated total",
    fromTelegram: "Telegram",
    deleted: "deleted product",
    waybillNo: (n) => `Waybill № ${n}`,
    checkedBy: "Checked by",
    reason: "Reason",
    noReason: "No reason written yet",
    lines: (n) => `Lines (${n})`,
    sendDistributor: "Send to distributor",
    sendAccountant: "Send to accountant",
    sendAgain: "Send again",
    markResolved: "✓ Resolved",
    reopen: "↩ Reopen",
    resolveConfirm: "Mark as resolved? It will move to History.",
    mistakesEmpty: "No mistakes 🎉",
    historyEmpty: "History is empty",
    status: { approved: "Approved", rejected: "Open", resolved: "Resolved mistake", received: "Order received" },
    allStatuses: "All statuses",
    orderReceivedTitle: (s) => `Order received — ${s}`,
    receivedFromOrder: "Received from order",
    distributorSent: (d) => `✓ Sent to supplier ${d}`,
    accountantSent: (d) => `✓ Sent to accountant ${d}`,
    lineStatus: { ok: "matches", high: "higher", low: "lower", unknown: "not in list", noprice: "no base price" },
    base: "base",
    debtsTitle: "Debts",
    debtsSoon: "This section is coming soon.",
    newProduct: "New product",
    editProduct: "Edit product",
    f: {
      type: "Type", category: "Category", name: "Name", nameRs: "Name on rs.ge", code: "rs.ge code",
      supplier: "Supplier", contactName: "Contact person", phone: "Phone (WhatsApp)", size: "Size", netSize: "Net size",
      price: "Price ₾", altSupplier: "Alt. supplier", comment: "Note",
    },
    nameRequired: "Name is required",
    delete: "Delete",
    deleteConfirm: (n) => `Delete “${n}”?`,
    cancel: "Cancel",
    save: "Save",
    saved: "✓ Saved",
    saveFailed: "Could not save. Please try again.",
    settings: "Settings",
    accountant: "Accountant",
    accountantPhone: "Accountant's WhatsApp number",
    accountantHint: "Approved waybills are sent to this number from History.",
    language: "Language",
    systemStatus: "System status",
    statusLabels: { storage: "Data storage", telegramBot: "Telegram bot", rsgeLogin: "rs.ge connection", gemini: "Photo reading (Gemini)", ceoRegistered: "CEO registered", passwordSet: "Password set" },
    botHelp: "Telegram bot commands",
    botHelpText: [
      "In the group: a waybill photo or number — price check",
      "In the group: a list, one product per line (e.g. “რუკოლა 2კგ”) — added to the order",
      "CEO's private chat: /password new_password — change the website password",
      "Any group: /chatid — the group's ID",
    ],
    logout: "Log out",
    close: "Close",
    loginTitle: "Log in",
    password: "Password",
    login: "Log in",
    wrongPassword: "Wrong password",
    tooMany: "Too many attempts — try again in 15 minutes",
    notSet: "No password set yet. The CEO should send the bot (in a private chat): /password new_password",
    connError: "Connection error — please try again",
    loading: "Loading…",
    stock: {
      search: "Search products…",
      all: "All", low: "Running low", withMin: "With minimum", allStores: "All stores", onlyDiff: "Only differences", onlySame: "Only matching",
      prioNames: { red: "High priority", yellow: "Moderate priority", cyan: "Low priority" },
      refresh: "↻ Refresh",
      views: { compare: "Compare", syrve: "Syrve", my: "MyStorage" },
      col: { prio: "Priority", name: "Product", syrve: "Syrve", min: "Minimum", inv: "Reconciliation Δ", status: "Status", diff: "Difference", same: "Matches" },
      kpi: { products: "Products", low: "Running low", lastInv: "Last reconciliation", asOf: "Syrve updated", endOfDay: "Stock at end of day",
        match: "Syrve ↔ MyStorage", since: (d) => `MyStorage since ${d}` },
      today: "Today", yesterday: "Yesterday", date: "Date",
      pastNote: "A past day: Syrve's stock at the end of that day (like Syrve Office's \"Stock balance\"). MyStorage, minimums and alarms are for today only.",
      noInv: "none in 2 months",
      invDoc: (n, c) => `${n ? "№ " + n + " · " : ""}${c} item(s) differed`,
      myHint: "MyStorage — our own warehouse count. Typing a new number is a hand edit, kept in History (when, before, after).",
      diffHint: "MyStorage − Syrve (all stores together).",
      sameHint: "✓ — MyStorage and Syrve are equal; ✗ — they differ.",
      sameYes: "matches", sameNo: "differs",
      notStarted: "MyStorage hasn't started yet — it starts with the first Excel stocktake.",
      minHint: "When MyStorage (Syrve, for an item MyStorage doesn't count yet) falls to the minimum, the bot posts an alarm in the Telegram group.",
      alarm: { open: "🔔 Sent", approved: "✅ Ordered", rejected: "❌ Not ordered", low: "Running low" },
      linked: "Orders as:", autoLinked: "auto", noLink: "Not linked to PriceCheck",
      autoOpt: "— automatic —", unlinkOpt: "— don't link —", changeLink: "change",
      noGroup: "The Telegram group is not known yet — write any message in the employees' group so the bot remembers it.",
      invError: "Could not read reconciliations: ",
      error: "Could not get data from Syrve: ",
      showing: (a, b) => `Showing ${a} of ${b} — narrow the search`,
      empty: "No products found",
      my: {
        open: "Movements",
        kpi: { start: "MyStorage started", startNote: "with the first stocktake", notStarted: "not started yet", counted: "Counted", lastTake: "Last stocktake", unlinked: "Unlinked waybill lines" },
        show: "show",
        startTitle: "To start MyStorage:",
        startSteps: ["„⬇ Excel“ — download the sheet (every product, with Syrve's amount).", "When counting, fill in the „ფაქტიური“ (counted) column (empty = not counted).",
          "„⬆ Upload stocktake“ — pick the file (our ⬇ Excel or Syrve's stocktake form), the count date and „before opening“ / „after closing“."],
        syrveError: "Could not read Syrve sales / write-offs: ",
        export: "Excel", import: "Upload stocktake", history: "History",
        onlyCounted: "Counted only", onlyNot: "Not counted yet",
        parts: { base: "Stocktake", in: "+ Waybills", buy: "+ Bazaar", cook: "± Cooking", sale: "− Sales", wo: "− Write-offs", edit: "± By hand" },
        subs: { stock: "Stock", buys: "Bazaar", cooks: "Cooked" },
        unlinkedTg: (n) => `${n} Telegram line(s) not recognised — link them in „Bazaar“ / „Cooked“.`,
        col: { lastIn: "Last arrival", date: "Date", move: "Movement", detail: "Detail", change: "Change", after: "Balance", product: "Product",
          counted: "Counted", diff: "Difference", file: "File", rows: "Lines", take: "Stocktake", other: "Was", confirmed: "Confirmed",
          was: "Before", now: "After", waybill: "Waybill", seller: "Supplier", rsName: "rs.ge name", qty: "Qty", exp: "Expires" },
        kinds: { start: "Stocktake", in: "Waybill", buy: "Bazaar", cook: "Cooked", used: "Cooking", sale: "Sales", wo: "Write-off", edit: "By hand" },
        moveNote: { start: "Opening amount (counted)", sale: "Syrve: the day's sales by recipe", wo: "Syrve: write-off acts",
          semiSale: "the day's sales — the semi-finished good itself (instead of Syrve's ingredients)" },
        usedFor: (n) => `to cook ${n}`,
        how: { size: "by size", learned: "from Syrve", pc: "1:1", unit: "" },
        warn: (n) => `⚠ ${n} waybill line(s) could not be converted to the unit and don't count — fill in „ზომა (ნეტო)“ in Products.`,
        warnLine: "Could not convert to the unit — fill in „ზომა (ნეტო)“ in Products",
        period: "Period:", noMoves: "No movements in this period.", notStartedItem: "MyStorage hasn't started — movements show after the first stocktake.",
        fromTake: (d) => `stocktake ${d}`,
        prods: "PriceCheck products whose approved waybills are added here:", noProds: "No product linked — no waybills are added.",
        add: "+ product", remove: "Remove", noCode: "no code",
        missSyrve: "Difference from Syrve", missMy: "Difference from MyStorage",
        takeOf: (d, m) => `stocktake ${d} (${m})`,
        modes: { open: "before opening", close: "after closing" },
        confirm: "Confirm", confirmAll: "Confirm all", fix: "= counted",
        fixHint: "Corrects MyStorage by hand to the counted amount (kept in History) and confirms the line.",
        unlinkedTitle: "Approved waybill lines that aren't added to any product",
        unlinkedNote: "Link them: ▸ on a storage product → „+ product“ (the PriceCheck product needs the right code and supplier).",
        hist: { takes: "Stocktakes", noTakes: "None uploaded yet", archived: "Confirmed differences", noArchived: "Nothing yet", edits: "Hand edits", noEdits: "Nothing yet" },
        startTag: "start", importedAt: "uploaded", del: "Delete",
        missRows: (n) => `${n} line(s) not recognised`,
        deleteFirst: "This is the first stocktake — deleting it restarts MyStorage (hand edits are deleted too). Delete?",
        deleteOne: (d) => `Delete the stocktake of ${d}?`,
        importTitle: "Upload a stocktake",
        importFirst: "First stocktake: the counted amounts become MyStorage's opening amounts. In our ⬇ Excel an empty „ფაქტიური“ = the product isn't counted yet; in Syrve's stocktake form an empty count = 0.",
        importLater: "MyStorage won't change — you'll see the differences from Syrve and from MyStorage separately; „Confirm“ moves them to History.",
        file: "Excel file", countDay: "Count date", readRows: (a, b) => `${a} line(s) read, ${b} counted`,
        formNote: (n) => `Syrve's stocktake form (${n} sheet(s)) — an empty „ფაქტიური ნაშთი“ = 0.`,
        dateFromFile: "Date taken from the file — change it if needed.", fileKept: "The file is kept with the stocktake.", download: "Download",
        cancel: "Cancel", doImport: "Upload",
        note: "MyStorage = stocktake + waybills approved in Telegram + bazaar („მივიღეთ:“) ± cooked semi-finished goods („მოვამზადეთ:“ — added, their ingredients taken) − Syrve sales (by recipe; a semi-finished good we track is taken itself) − Syrve write-off acts ± hand edits.",
        tg: {
          periods: { week: "Week", month: "Month", year: "Year" }, prevNote: "compared with the previous period of the same length",
          kpi: { buys: "Purchases", spent: "Spent", vsPrev: "vs previous:", products: "Products", batches: "Batches", cookCost: "Cost", semis: "Semi-finished cooked" },
          col: { bought: "Bought", spent: "Paid", avg: "Avg. price", prev: "Previous period", change: "Change", by: "Who", written: "Written in chat", unitPrice: "Unit price",
            kind: "Type", link: "Which product", cooked: "Cooked", costUnit: "Cost per unit", shelf: "Shelf life", lastBatch: "Last batch",
            ingredient: "Ingredient", used: "Used", cost: "Cost", priceFrom: "Price from" },
          kinds: { buy: "Bazaar", cook: "Cooked" },
          src: { buy: "bazaar", wb: "waybill", cook: "our semi-finished", syrve: "Syrve cost price" },
          unlinkedTitle: "Telegram lines that weren't recognised", unlinkedNote: "Pick the product — the name is remembered and the bot recognises it next time.",
          noUnit: "Could not convert the unit — delete it and write it again in the product's unit.",
          del: "Delete", deleteOne: "Delete this entry? It no longer counts in MyStorage.",
          noBuys: "No bazaar purchases in this period.", noBatches: "Not cooked in this period.", noRecipe: "No recipe in Syrve — no ingredients are taken.",
          noPrice: "no price known", days: "days", exp: "expires",
          shelfHint: "Shelf life in days — type it once, it applies to every following batch until changed.",
          pending: (n) => `Reading ${n} ingredient cost price(s) from Syrve…`, costError: "Could not read Syrve cost prices: ",
          buysNote: "Telegram: „მივიღეთ:“ — one product per line with amount and the price paid (e.g. „პომიდორი 3 კგ 18₾“). Price = paid ÷ amount.",
          cooksNote: "Telegram: „მოვამზადეთ:“ — one semi-finished good per line with the amount. Cost = recipe × our latest purchase price (bazaar / waybill), Syrve's where we have none.",
        },
        xl: { sheet: "Stocktake", name: "პროდუქტი", group: "ჯგუფი", unit: "ერთეული", counted: "ფაქტიური" },
        errors: { no_header: "Could not find the „ფაქტიური“ (counted) column.", xlsx: "The Excel library could not load — check the internet connection.",
          no_rows: "No counted amounts in the file (the „ფაქტიური“ column is empty or the products weren't recognised).",
          bad_day: "Wrong count date.", before_start: "This date is before MyStorage started.", not_latest: "Only the newest stocktake can be deleted.",
          no_start: "Upload the first stocktake first (MyStorage → ⬆).", bad_number: "Not a number.", not_found: "Not found.",
          bad_file: "The file could not be saved." },
      },
    },
    semi: {
      search: "Search semi-finished…", kg: "kg", semiTag: "semi", total: "Total",
      kpi: { items: "Semi-finished goods", withRecipe: "With a recipe", pending: "Prices being read" },
      pendingNote: "Syrve cost prices are read a batch at a time", error: "Could not get data from Syrve: ",
      col: { name: "Semi-finished good", unit: "Unit", norm: "Usage norm", output: "Total output", recipeCost: "Recipe cost", perUnitRow: "Per unit", perKgRow: "Per kg",
        sku: "SKU", product: "Product", gross: "Gross (unit)", grossKg: "Gross, kg", cold: "Cold loss", netKg: "Net, kg", heat: "Heat loss",
        outKg: "Output, kg", cost: "Cost, ₾", perUnit: "Price per unit", perKg: "Price per kg" },
      norm: "Usage norm", output: "Total output", writeoff: "Write-off method", cost: "Cost", validFrom: "Recipe valid from",
      writeoffNames: { ingredients: "Write off ingredients", product: "Write off the semi-finished good" },
      subOf: (name, out, unit) => `${name} — recipe for ${out} ${unit}`,
      noRecipe: "no recipe", noRecipeLong: "This semi-finished good has no recipe valid today in Syrve.",
      empty: "No semi-finished goods found",
      note: "From Syrve: semi-finished goods and their recipes valid today, at Syrve's cost prices (as in the Menu). Click a row for its recipe; ▸ on an ingredient opens its own recipe.",
    },
    report: {
      title: "Stock usage",
      presets: { today: "Today", yesterday: "Yesterday", week: "This week", month: "This month", lastMonth: "Last month" },
      from: "from", to: "to",
      kpi: { cost: "Usage, at cost", items: "Products", days: "Days with sales", perDay: "Average per day" },
      search: "Search products…", allGroups: "All groups", type: "Type",
      kinds: { all: "All types", goods: "Raw goods", semi: "Semi-finished", other: "Other" },
      sortBy: "Sort", sorts: { most: "Most used first", least: "Least used first", costMost: "Highest cost first", costLeast: "Lowest cost first" },
      col: { name: "Product", group: "Group", unit: "Unit", qty: "Used", cost: "Cost", avg: "Avg per day", share: "Share" },
      semiTag: "semi", totalRow: (n) => `Total · ${n} products`,
      empty: "No usage in this period",
      error: "Could not get data from Syrve: ",
      note: "Syrve's „Product COST“: what sales took out by recipe. Average per day = usage ÷ days with sales. Click a column header to sort highest first / lowest first. Click a product to see its restocks and dishes.",
      det: {
        restocks: "Restocks (supplier waybills)", dishes: "Where it was used (dishes)",
        col: { day: "Date", num: "Waybill №", supplier: "Supplier", qty: "Quantity", price: "Price", sum: "Sum", dish: "Dish", used: "Used", cost: "Cost", share: "Share" },
        restockTotal: (n, q) => `Total ${n} restock(s) · ${q}`, usedTotal: "Total",
        noRestocks: "No restocks in this period", noDishes: "No usage in this period",
        error: "Could not read: ", close: "Close",
      },
    },
  },
};

const TABS = ["products", "semi", "distributors", "bazaar", "orders", "storage", "report", "mistakes", "debts", "history"];

// ── Categories ───────────────────────────────────────────────────────────────

const CATEGORIES = ["ხორცეული", "ყველი", "ზეთი", "პასტა", "ბოსტნეული", "რძის პროდუქტი", "ყავა", "თხილეული", "გაყინული", "სხვა"];
const CAT_EN = {
  "ხორცეული": "Meat", "ყველი": "Cheese", "ზეთი": "Oil", "პასტა": "Pasta", "ბოსტნეული": "Vegetables",
  "რძის პროდუქტი": "Dairy", "ყავა": "Coffee", "თხილეული": "Nuts", "გაყინული": "Frozen", "სხვა": "Other",
};
const CAT_COLORS = {
  "ხორცეული": ["#fcd690", "#7a4a00"], "ყველი": ["#fdeaa7", "#6b5200"], "ზეთი": ["#d9ef8f", "#3f5a00"],
  "პასტა": ["#f9d3b4", "#7a3e10"], "ბოსტნეული": ["#b4ecd6", "#0d6046"], "რძის პროდუქტი": ["#dbe8ff", "#1d3f8a"],
  "ყავა": ["#e6d2bd", "#5a3416"], "თხილეული": ["#efdcc8", "#6b4422"], "გაყინული": ["#cdeefc", "#0b5875"], "სხვა": ["#e8e6e1", "#555"],
};
function catColor(cat) {
  if (CAT_COLORS[cat]) return CAT_COLORS[cat];
  let h = 0;
  for (const ch of String(cat)) h = (h * 31 + ch.codePointAt(0)) % 360;
  return [`hsl(${h} 70% 88%)`, `hsl(${h} 45% 28%)`];
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const num = (v) => Number(v) || 0;
const money = (n) => (num(n) > 0 ? `${num(n).toFixed(2)}₾` : "—");
const NET_UNITS = ["კგ", "ლ", "ც"];
// unit price = price ÷ the number in ზომა ("1.5 კგ" → 1.5), per the unit written there; "" when ზომა has no number
const unitPrice = (p) => {
  const m = String(p.unit || "").replace(",", ".").match(/(\d+(?:\.\d+)?)\s*([^\d\s.,x×]*)/);
  const size = m ? Number(m[1]) : 0;
  return size > 0 && num(p.basePrice) > 0 ? `${(num(p.basePrice) / size).toFixed(2)}₾${m[2] ? "/" + m[2] : ""}` : "";
};
const qtyStr = (n) => String(Math.round(num(n) * 1000) / 1000);
const norm = (s) => String(s ?? "").toLowerCase().trim();

function fmtDate(iso, withYear = false) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return String(iso).slice(0, 10);
  const p = (x) => String(x).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}${withYear ? "." + d.getFullYear() : ""} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// Same rule as the server: "599 11 22 33" → "995599112233"
function waNumber(phone) {
  let d = String(phone ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 9) d = "995" + d;
  if (d.length === 10 && d.startsWith("0")) d = "995" + d.slice(1);
  return d.length >= 10 && d.length <= 15 ? d : "";
}
const waUrl = (phone, text) => `https://wa.me/${waNumber(phone)}${text ? "?text=" + encodeURIComponent(text) : ""}`;

function downloadCsv(filename, header, rows) {
  const esc = (v) => {
    const s = String(v ?? "");
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = "﻿" + [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}
async function api(path, body, method) {
  const res = await fetch(path, {
    method: method || (body !== undefined ? "POST" : "GET"),
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
  });
  let data = null;
  try { data = JSON.parse(await res.text()); } catch {}
  if (!res.ok) throw new ApiError(data?.error || `HTTP ${res.status}`, res.status);
  return data;
}

function readLang() {
  try { return localStorage.getItem("pc_lang") === "en" ? "en" : "ka"; } catch { return "ka"; }
}
function tabFromHash() {
  const h = (location.hash || "").replace("#", "");
  return TABS.includes(h) ? h : "products";
}

// ── Small UI pieces ──────────────────────────────────────────────────────────

function WaIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.06c-.24.68-1.42 1.3-1.95 1.34-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.25-.27.54-.34.72-.34h.52c.17 0 .39-.06.61.47.24.56.79 1.92.86 2.06.07.14.11.3.02.48-.09.18-.14.3-.27.46-.13.16-.28.36-.4.48-.13.13-.27.28-.12.55.16.27.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.13.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.13.45.2.52.32.07.11.07.66-.17 1.34z" />
    </svg>
  );
}

function CatPill({ cat, lang }) {
  if (!cat) return <span className="muted">—</span>;
  const [bg, fg] = catColor(cat);
  return <span className="pill" style={{ background: bg, color: fg }}>{lang === "en" && CAT_EN[cat] ? CAT_EN[cat] : cat}</span>;
}

function Kpis({ items }) {
  return (
    <div className="kpis">
      {items.map(([label, value], i) => (
        <div className="card kpi" key={i}>
          <div className="kpi-label">{label}</div>
          <div className="kpi-value">{value}</div>
        </div>
      ))}
    </div>
  );
}

function Contact({ name, phone }) {
  if (!name && !phone) return <span className="muted">—</span>;
  const n = waNumber(phone);
  return (
    <span className="contact">
      {name ? name + " " : ""}{phone}
      {n && <a className="dot" href={waUrl(phone)} target="_blank" rel="noopener" title="WhatsApp" />}
    </span>
  );
}

function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

// ── Login ────────────────────────────────────────────────────────────────────

function Login({ t, lang, setLang, passwordSet, onDone }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(passwordSet ? "" : t.notSet);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!pw) return;
    setBusy(true); setErr("");
    try {
      await api("/api/login", { password: pw });
      onDone();
    } catch (er) {
      setErr(er.message === "wrong" ? t.wrongPassword : er.message === "too_many" ? t.tooMany : er.message === "not_set" ? t.notSet : t.connError);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="login-wrap">
      <form className="card login" onSubmit={submit}>
        <div className="login-top">
          <div className="brand">🫓 Focacceria <span className="muted">— {t.appSub}</span></div>
          <button type="button" className="btn-ghost small" onClick={() => setLang(lang === "ka" ? "en" : "ka")}>{lang === "ka" ? "EN" : "ქა"}</button>
        </div>
        <label className="field-label">{t.password}</label>
        <input className="input" type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        {err && <div className="error-text">{err}</div>}
        <button className="btn-dark wide" disabled={busy || !pw}>{busy ? "…" : t.login}</button>
      </form>
    </div>
  );
}

// ── Products table (Products + Bazaar tabs) ──────────────────────────────────

function ProductTable({ t, lang, rows, onEdit, emptyText }) {
  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th className="c-n">{t.col.n}</th><th>{t.col.cat}</th><th>{t.col.name}</th><th>{t.col.code}</th>
              <th>{t.col.supplier}</th><th>{t.col.contact}</th><th>{t.col.size}</th><th>{t.col.netSize}</th><th>{t.col.price}</th>
              <th>{t.col.unitPrice}</th><th>{t.col.comment}</th><th />
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={p.id}>
                <td className="c-n muted">{i + 1}</td>
                <td><CatPill cat={p.category} lang={lang} /></td>
                <td className="strong">
                  {p.name}
                  {p.type === "bazaar" && <span className="tag">{t.bazaarTag}</span>}
                  {p.isAlt && <span className="tag">ALT</span>}
                </td>
                <td className="muted mono">{p.code || "—"}</td>
                <td>{p.supplier || <span className="muted">—</span>}</td>
                <td><Contact name={p.contactName} phone={p.phone} /></td>
                <td>{p.unit || <span className="muted">—</span>}</td>
                <td>{p.netSize > 0 ? `${p.netSize} ${p.netUnit || NET_UNITS[0]}` : <span className="muted">—</span>}</td>
                <td className="strong">{money(p.basePrice)}</td>
                <td>{unitPrice(p) || <span className="muted">—</span>}</td>
                <td className="muted small">
                  {p.comment}
                  {p.altSupplier && <div>{t.alt} {p.altSupplier}</div>}
                </td>
                <td className="c-act"><button className="icon-btn" title={t.edit} onClick={() => onEdit(p)}>✎</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <Empty>{emptyText}</Empty>}
    </div>
  );
}

function productCsv(list, name) {
  downloadCsv(name, ["type", "category", "name", "nameRs", "code", "supplier", "contactName", "phone", "size", "price", "altSupplier", "comment", "netSize", "unitPrice"],
    list.map((p) => [p.type, p.category, p.name, p.nameRs, p.code, p.supplier, p.contactName, p.phone, p.unit, p.basePrice, p.altSupplier, p.comment,
      p.netSize > 0 ? `${p.netSize} ${p.netUnit || NET_UNITS[0]}` : "", unitPrice(p)]));
}

function matchesSearch(p, q) {
  if (!q) return true;
  return [p.name, p.nameRs, p.code, p.supplier, p.contactName, p.phone, p.category, p.comment].some((v) => norm(v).includes(q));
}

function ProductsTab({ t, lang, products, onEdit, onAdd }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [sup, setSup] = useState("");
  const [type, setType] = useState("");
  const cats = useMemo(() => [...new Set(products.map((p) => p.category).filter(Boolean))].sort(), [products]);
  const sups = useMemo(() => [...new Set(products.map((p) => p.supplier).filter(Boolean))].sort(), [products]);
  const rows = products.filter((p) =>
    matchesSearch(p, norm(q)) && (!cat || p.category === cat) && (!sup || p.supplier === sup) && (!type || p.type === type));
  const priced = products.filter((p) => num(p.basePrice) > 0);
  const avg = priced.length ? priced.reduce((s, p) => s + num(p.basePrice), 0) / priced.length : 0;
  return (
    <>
      <Kpis items={[
        [t.kpi.products, products.length],
        [t.kpi.suppliers, sups.length],
        [t.kpi.avgPrice, avg ? `${avg.toFixed(2)}₾` : "—"],
        [t.kpi.alternatives, products.filter((p) => p.altSupplier || p.isAlt).length],
      ]} />
      <div className="toolbar">
        <input className="input grow" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">{t.allCats}</option>
          {cats.map((c) => <option key={c} value={c}>{lang === "en" && CAT_EN[c] ? CAT_EN[c] : c}</option>)}
        </select>
        <select className="input" value={sup} onChange={(e) => setSup(e.target.value)}>
          <option value="">{t.allSuppliers}</option>
          {sups.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t.allTypes}</option>
          <option value="distributor">{t.typeDistributor}</option>
          <option value="bazaar">{t.typeBazaar}</option>
        </select>
        <button className="btn-dark" onClick={() => onAdd("distributor")}>{t.add}</button>
        <button className="btn-outline" onClick={() => productCsv(rows, "products.csv")}>{t.csv}</button>
      </div>
      <ProductTable t={t} lang={lang} rows={rows} onEdit={onEdit} emptyText={products.length ? t.noProducts : t.noProductsYet} />
    </>
  );
}

// ── Supplier cards (Distributors + Bazaar tabs) ──────────────────────────────

function groupBySupplier(products) {
  const map = new Map();
  for (const p of products) {
    const key = p.supplier || "";
    if (!key) continue;
    if (!map.has(key)) map.set(key, { name: key, products: [], contactName: "", phone: "" });
    const g = map.get(key);
    g.products.push(p);
    if (!g.phone && p.phone) { g.phone = p.phone; g.contactName = p.contactName; }
    if (!g.contactName && p.contactName) g.contactName = p.contactName;
  }
  return [...map.values()].sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name));
}

function SupplierCards({ groups }) {
  return (
    <div className="supplier-grid">
      {groups.map((g) => (
        <div className="card supplier" key={g.name}>
          <div className="supplier-head">
            <div className="strong">{g.name}</div>
            {waNumber(g.phone) && (
              <a className="btn-wa small" href={waUrl(g.phone)} target="_blank" rel="noopener"><WaIcon /> WA</a>
            )}
          </div>
          {(g.contactName || g.phone) && <div className="supplier-contact">{[g.contactName, g.phone].filter(Boolean).join(" ")}</div>}
          <div className="supplier-products">{g.products.map((p) => p.name).join(", ")}</div>
        </div>
      ))}
    </div>
  );
}

function DistributorsTab({ t, products }) {
  const groups = groupBySupplier(products.filter((p) => p.type !== "bazaar"));
  return (
    <>
      <Kpis items={[[t.kpi.suppliers, groups.length], ...groups.slice(0, 3).map((g) => [g.name, g.products.length])]} />
      {groups.length ? <SupplierCards groups={groups} /> : <div className="card"><Empty>{t.noSuppliers}</Empty></div>}
    </>
  );
}

function BazaarTab({ t, lang, products, onEdit, onAdd }) {
  const [q, setQ] = useState("");
  const bazaar = products.filter((p) => p.type === "bazaar");
  const groups = groupBySupplier(bazaar);
  const rows = bazaar.filter((p) => matchesSearch(p, norm(q)));
  const known = bazaar.filter((p) => num(p.basePrice) > 0).length;
  return (
    <>
      <Kpis items={[
        [t.kpi.suppliers, groups.length],
        [t.kpi.products, bazaar.length],
        [t.kpi.priceKnown, known],
        [t.kpi.priceUnknown, bazaar.length - known],
      ]} />
      <div className="toolbar">
        <input className="input grow" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-dark" onClick={() => onAdd("bazaar")}>{t.add}</button>
        <button className="btn-outline" onClick={() => productCsv(rows, "bazaar.csv")}>{t.csv}</button>
      </div>
      {groups.length > 0 && <SupplierCards groups={groups} />}
      <ProductTable t={t} lang={lang} rows={rows} onEdit={onEdit} emptyText={bazaar.length ? t.noProducts : t.bazaarEmpty} />
    </>
  );
}

// ── Orders ───────────────────────────────────────────────────────────────────

function orderMessage(lines) {
  return "გამარჯობა! Focacceria-ს შეკვეთა:\n" +
    lines.map((l) => `• ${l.name} — ${qtyStr(l.qty)}${l.unit ? " " + l.unit : ""}${l.comment ? ` (${l.comment})` : ""}`).join("\n") +
    "\nგმადლობთ!";
}

function OrderLine({ t, item, product, onChange, onRemove }) {
  const [local, setLocal] = useState({ qty: String(item.qty), unit: item.unit || "", comment: item.comment || "" });
  const focused = useRef(false);
  const timer = useRef(null);
  useEffect(() => {
    if (!focused.current) setLocal({ qty: String(item.qty), unit: item.unit || "", comment: item.comment || "" });
  }, [item.qty, item.unit, item.comment]);
  const update = (field, value) => {
    const next = { ...local, [field]: value };
    setLocal(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(next), 700);
  };
  const flush = () => {
    focused.current = false;
    clearTimeout(timer.current);
    if (local.qty !== String(item.qty) || local.unit !== (item.unit || "") || local.comment !== (item.comment || "")) onChange(local);
  };
  const inputProps = { onFocus: () => { focused.current = true; }, onBlur: flush };
  return (
    <div className="order-line">
      <div className="order-line-top">
        <div>
          <div className="strong">{product?.name || `#${item.productId} (${t.deleted})`}</div>
          <div className="order-line-meta">
            <span className="small muted">{money(product?.basePrice)}</span>
            {product?.unit && <span className="chip">{product.unit}</span>}
            {item.source === "telegram" && <span className="chip tg" title={item.by}>✈ {t.fromTelegram}</span>}
          </div>
        </div>
        <button className="x-btn" onClick={onRemove} title="✕">×</button>
      </div>
      <div className="order-line-inputs">
        <input className="input qty" inputMode="decimal" value={local.qty} onChange={(e) => update("qty", e.target.value)} {...inputProps} aria-label={t.qty} />
        <input className="input unit" value={local.unit} onChange={(e) => update("unit", e.target.value)} placeholder="კგ" {...inputProps} aria-label={t.unit} />
        <input className="input grow" value={local.comment} onChange={(e) => update("comment", e.target.value)} placeholder={t.commentPh} {...inputProps} />
      </div>
    </div>
  );
}

function OrdersTab({ t, lang, products, order, orderOps }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const inOrder = useMemo(() => new Set(order.items.map((i) => i.productId)), [order]);
  const list = products.filter((p) => matchesSearch(p, norm(q)) && (!type || p.type === type));

  const groups = useMemo(() => {
    const map = new Map();
    for (const it of order.items) {
      const p = byId.get(it.productId);
      const key = p?.supplier || "—";
      if (!map.has(key)) map.set(key, { supplier: key, items: [], phone: "", contactName: "" });
      const g = map.get(key);
      g.items.push(it);
      if (!g.phone && p?.phone) { g.phone = p.phone; g.contactName = p.contactName; }
    }
    return [...map.values()];
  }, [order, byId]);

  const total = order.items.reduce((s, it) => s + num(byId.get(it.productId)?.basePrice) * num(it.qty), 0);
  const toggle = (p) => orderOps(inOrder.has(p.id) ? [{ op: "remove", productId: p.id }] : [{ op: "set", productId: p.id, qty: 1, unit: "" }]);

  return (
    <div className="orders">
      <div className="card orders-list">
        <div className="toolbar inner">
          <input className="input grow" placeholder={t.searchProduct} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">{t.all}</option>
            <option value="distributor">{t.typeDistributor}</option>
            <option value="bazaar">{t.typeBazaar}</option>
          </select>
        </div>
        <div className="orders-scroll">
          {list.map((p) => {
            const on = inOrder.has(p.id);
            return (
              <div className={"order-row" + (on ? " on" : "")} key={p.id}>
                <div className="order-row-main">
                  <div className="strong">{p.name}</div>
                  <div className="small muted">{[p.supplier, lang === "en" && CAT_EN[p.category] ? CAT_EN[p.category] : p.category].filter(Boolean).map((x) => "· " + x).join(" ")}</div>
                </div>
                <div className="order-row-price">
                  <div className="strong">{money(p.basePrice)}</div>
                  {p.unit && <div className="small muted">{p.unit}</div>}
                </div>
                <button className={"round-btn" + (on ? " on" : "")} onClick={() => toggle(p)} aria-label={on ? "remove" : "add"}>{on ? "✓" : "+"}</button>
              </div>
            );
          })}
          {!list.length && <Empty>{products.length ? t.noProducts : t.noProductsYet}</Empty>}
        </div>
      </div>

      <div className="card order-panel">
        <div className="order-panel-head">
          <div className="strong big">{t.order}</div>
          {order.items.length > 0 && (
            <button className="btn-danger-outline" onClick={() => confirm(t.clearConfirm) && orderOps([{ op: "clear" }])}>{t.clear}</button>
          )}
        </div>
        {!order.items.length && <Empty>{t.orderEmpty}<div className="small muted hint">{t.orderHint}</div></Empty>}
        {groups.map((g) => {
          const lines = g.items.map((it) => ({ ...it, name: byId.get(it.productId)?.name || `#${it.productId}` }));
          const allSent = g.items.every((it) => it.status === "sent");
          const someSent = g.items.some((it) => it.status === "sent");
          const lastSent = g.items.map((it) => it.sentAt).filter(Boolean).sort().pop();
          const ids = g.items.map((it) => it.productId);
          return (
            <div className="order-group" key={g.supplier}>
              <div className="order-group-head">
                <div>
                  <div className="strong">{g.supplier}</div>
                  <div className="small muted">{[g.contactName, g.phone].filter(Boolean).join(" ")}</div>
                </div>
                <div className="small muted">{t.positions(g.items.length)}</div>
              </div>
              {g.items.map((it) => (
                <OrderLine key={it.productId} t={t} item={it} product={byId.get(it.productId)}
                  onChange={(v) => orderOps([{ op: "set", productId: it.productId, qty: v.qty, unit: v.unit, comment: v.comment }])}
                  onRemove={() => orderOps([{ op: "remove", productId: it.productId }])} />
              ))}
              <div className="order-group-actions">
                {allSent && lastSent && <div className="sent-note">{t.sentAt(fmtDate(lastSent))}</div>}
                {!allSent && someSent && <div className="warn-note">{t.resend}</div>}
                {!waNumber(g.phone) && <div className="small muted">{t.noPhone}</div>}
                <a className="btn-wa" href={waUrl(g.phone, orderMessage(lines))} target="_blank" rel="noopener"
                  onClick={() => orderOps([{ op: "sent", productIds: ids }])}>
                  <WaIcon size={16} /> {t.whatsappTo(g.supplier)}
                </a>
                <button className="btn-green-outline" onClick={() => confirm(t.receivedConfirm(g.supplier)) && orderOps([{ op: "received", productIds: ids }])}>
                  {t.received}
                </button>
              </div>
            </div>
          );
        })}
        {order.items.length > 0 && (
          <div className="order-total">
            <span className="muted">{t.estTotal}</span>
            <span className="strong big">{total.toFixed(2)}₾</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Waybill cards (Mistakes + History) ───────────────────────────────────────

function LinesTable({ t, rows }) {
  return (
    <div className="table-scroll">
      <table className="table mini">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={"line-" + r.s}>
              <td>{r.n}</td>
              <td className="nowrap">{qtyStr(r.q)} {r.u}</td>
              <td className="nowrap strong">{num(r.p).toFixed(2)}₾</td>
              <td className="nowrap muted">{r.b != null ? `${t.base}: ${num(r.b).toFixed(2)}₾` : ""}</td>
              <td className="nowrap"><span className={"status-dot s-" + r.s}>{t.lineStatus[r.s] || r.s}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RecordCard({ t, rec, children }) {
  const [open, setOpen] = useState(false);
  const isOrder = rec.kind === "order";
  const bad = (rec.rows || []).filter((r) => r.s === "high" || r.s === "low").length;
  return (
    <div className="card record">
      <div className="record-head">
        <div>
          <div className="strong">{isOrder ? t.orderReceivedTitle(rec.supplier) : t.waybillNo(rec.number)}</div>
          <div className="small muted">
            {[!isOrder && rec.seller, rec.total && `${rec.total}₾`, rec.by && `${t.checkedBy}: ${rec.by}`, fmtDate(rec.decidedAt || rec.createdAt)]
              .filter(Boolean).join(" · ")}
          </div>
        </div>
        <span className={"status-pill st-" + rec.status}>{t.status[rec.status] || rec.status}</span>
      </div>

      {(rec.status === "rejected" || rec.status === "resolved") && (
        <div className={"reason" + (rec.comment ? "" : " empty-reason")}>
          {rec.comment ? <><b>{t.reason}:</b> {rec.comment}</> : t.noReason}
        </div>
      )}
      {rec.receivedItems?.length > 0 && (
        <div className="small received-line">🛒 {t.receivedFromOrder}: {rec.receivedItems.map((x) => `${x.name} ${qtyStr(x.qty)}${x.unit ? " " + x.unit : ""}`).join(", ")}</div>
      )}
      {isOrder && (
        <div className="small">{rec.items.map((x) => `${x.name} — ${qtyStr(x.qty)}${x.unit ? " " + x.unit : ""}${x.comment ? ` (${x.comment})` : ""}`).join(" · ")}</div>
      )}
      {!isOrder && rec.rows?.length > 0 && (
        <button className="link-btn" onClick={() => setOpen(!open)}>
          {t.lines(rec.rows.length)} {bad > 0 && <span className="bad-count">⚠ {bad}</span>} {open ? "▴" : "▾"}
        </button>
      )}
      {open && <LinesTable t={t} rows={rec.rows} />}
      {children && <div className="record-actions">{children}</div>}
    </div>
  );
}

function recordSearch(rec, q) {
  if (!q) return true;
  return [rec.number, rec.seller, rec.supplier, rec.by, rec.comment, ...(rec.rows || []).map((r) => r.n), ...(rec.items || []).map((x) => x.name)]
    .some((v) => norm(v).includes(q));
}

function MistakesTab({ t, log, logAction, refresh }) {
  const [q, setQ] = useState("");
  const open = log.filter((r) => r.kind !== "order" && r.status === "rejected");
  const resolved = log.filter((r) => r.status === "resolved");
  const rows = open.filter((r) => recordSearch(r, norm(q)));
  const amount = open.reduce((s, r) => s + num(r.total), 0);
  return (
    <>
      <Kpis items={[
        [t.kpi.open, open.length],
        [t.kpi.sentToDistributor, open.filter((r) => r.distributorSentAt).length],
        [t.kpi.resolved, resolved.length],
        [t.kpi.openAmount, amount ? `${amount.toFixed(2)}₾` : "—"],
      ]} />
      <div className="toolbar">
        <input className="input grow" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="records">
        {rows.map((rec) => (
          <RecordCard key={rec.token} t={t} rec={rec}>
            {rec.distributorSentAt && <span className="sent-note">{t.distributorSent(fmtDate(rec.distributorSentAt))}</span>}
            <a className="btn-wa" href={`/wa/${rec.token}/d`} target="_blank" rel="noopener" onClick={() => setTimeout(refresh, 1500)}>
              <WaIcon size={16} /> {rec.distributorSentAt ? t.sendAgain : t.sendDistributor}
            </a>
            <button className="btn-dark" onClick={() => confirm(t.resolveConfirm) && logAction(rec.token, "resolve")}>{t.markResolved}</button>
          </RecordCard>
        ))}
        {!rows.length && <div className="card"><Empty>{open.length ? t.noProducts : t.mistakesEmpty}</Empty></div>}
      </div>
    </>
  );
}

function HistoryTab({ t, log, logAction, refresh }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const items = log.filter((r) => r.status === "approved" || r.status === "resolved" || r.status === "received");
  const rows = items.filter((r) => (!status || r.status === status) && recordSearch(r, norm(q)));
  const approved = items.filter((r) => r.status === "approved");
  return (
    <>
      <Kpis items={[
        [t.kpi.total, items.length],
        [t.kpi.approved, approved.length],
        [t.kpi.sentToAccountant, approved.filter((r) => r.accountantSentAt).length],
        [t.kpi.ordersReceived, items.filter((r) => r.status === "received").length],
      ]} />
      <div className="toolbar">
        <input className="input grow" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input grow" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t.allStatuses}</option>
          <option value="approved">{t.status.approved}</option>
          <option value="resolved">{t.status.resolved}</option>
          <option value="received">{t.status.received}</option>
        </select>
      </div>
      <div className="records">
        {rows.map((rec) => (
          <RecordCard key={rec.token} t={t} rec={rec}>
            {rec.status === "approved" && (
              <>
                {rec.accountantSentAt && <span className="sent-note">{t.accountantSent(fmtDate(rec.accountantSentAt))}</span>}
                <a className={rec.accountantSentAt ? "btn-outline" : "btn-wa"} href={`/wa/${rec.token}/a`} target="_blank" rel="noopener" onClick={() => setTimeout(refresh, 1500)}>
                  <WaIcon size={16} /> {rec.accountantSentAt ? t.sendAgain : t.sendAccountant}
                </a>
              </>
            )}
            {rec.status === "resolved" && (
              <>
                {rec.distributorSentAt && <span className="sent-note">{t.distributorSent(fmtDate(rec.distributorSentAt))}</span>}
                <button className="btn-outline" onClick={() => logAction(rec.token, "reopen")}>{t.reopen}</button>
              </>
            )}
          </RecordCard>
        ))}
        {!rows.length && <div className="card"><Empty>{t.historyEmpty}</Empty></div>}
      </div>
    </>
  );
}

function DebtsTab({ t }) {
  return (
    <div className="card soon">
      <div className="soon-icon">💳</div>
      <div className="strong big">{t.debtsTitle}</div>
      <div className="muted">{t.debtsSoon}</div>
    </div>
  );
}

// ── Semi-finished goods (Syrve recipes) ──────────────────────────────────────

const fmtQ = (v, d = 4) => (v === null || v === undefined ? "—" : Number(v).toFixed(d));
const WRITEOFF = { ASSEMBLE: "ingredients", WRITEOFF_INGREDIENTS: "ingredients", INGREDIENTS: "ingredients", DIRECT: "product", WRITEOFF_PRODUCT: "product", PRODUCT: "product" };

// One recipe card, like Syrve's „Recipe“ tab; a semi-finished ingredient opens its own card underneath.
function SemiRecipe({ t, item, byId, depth = 0 }) {
  const s = t.semi;
  const [open, setOpen] = useState({});
  const wo = WRITEOFF[String(item.writeoff || "").toUpperCase()];
  return (
    <div className={"semi-recipe" + (depth ? " nested" : "")}>
      <div className="table-scroll">
        <table className="table mini semi-lines">
          <thead><tr>
            <th className="r">№</th><th>{s.col.sku}</th><th>{s.col.product}</th><th>{s.col.unit}</th>
            <th className="r">{s.col.gross}</th><th className="r">{s.col.grossKg}</th><th className="r">{s.col.cold}</th>
            <th className="r">{s.col.netKg}</th><th className="r">{s.col.heat}</th><th className="r">{s.col.outKg}</th>
            <th className="r">{s.col.cost}</th><th className="r">{s.col.perUnit}</th><th className="r">{s.col.perKg}</th>
          </tr></thead>
          <tbody>
            {item.lines.flatMap((l) => {
              const sub = l.semi && byId.get(l.id);
              const isOpen = !!open[l.n];
              return [
                <tr key={l.n} className={sub ? "semi-has" : ""} onClick={sub ? () => setOpen({ ...open, [l.n]: !isOpen }) : undefined}>
                  <td className="r muted mono">{l.n}</td><td className="muted mono small">{l.sku || "—"}</td>
                  <td className="strong">{sub && <span className="caret">{isOpen ? "▾" : "▸"}</span>}{l.name}{l.semi && <span className="tag">{s.semiTag}</span>}</td>
                  <td className="muted">{l.unit}</td>
                  <td className="r mono">{fmtQ(l.gross, 3)}</td><td className="r mono">{fmtQ(l.grossKg)}</td><td className="r mono">{fmtQ(l.coldPct, 2)}%</td>
                  <td className="r mono">{fmtQ(l.netKg)}</td><td className="r mono">{fmtQ(l.heatPct, 2)}%</td><td className="r mono">{fmtQ(l.outKg)}</td>
                  <td className="r mono">{l.cost === null ? "—" : l.cost.toFixed(2)}</td><td className="r mono">{l.unitCost === null ? "—" : l.unitCost.toFixed(2)}</td>
                  <td className="r mono">{l.perKg === null ? "—" : l.perKg.toFixed(2)}</td>
                </tr>,
                sub && isOpen && (
                  <tr key={l.n + ":sub"} className="sub"><td colSpan={13}>
                    <div className="muted small semi-subhead">{s.subOf(sub.name, qtyStr(sub.out), sub.unit)}</div>
                    <SemiRecipe t={t} item={sub} byId={byId} depth={depth + 1} />
                  </td></tr>
                ),
              ];
            })}
          </tbody>
          <tfoot><tr>
            <td colSpan={5} className="strong">{s.total}</td>
            <td className="r mono strong">{fmtQ(item.grossKg)}</td><td></td><td className="r mono strong">{fmtQ(item.netKg)}</td><td></td>
            <td className="r mono strong">{fmtQ(item.outKg)}</td><td className="r mono strong">{item.cost === null ? "—" : item.cost.toFixed(2)}</td><td></td><td></td>
          </tr></tfoot>
        </table>
      </div>
      {depth === 0 && (
        <div className="semi-info small">
          <span>{s.norm}: <b>{qtyStr(item.out)} {item.unit}</b></span>
          <span>{s.output}: <b>{fmtQ(item.outKg)} {s.kg}</b></span>
          <span>{s.writeoff}: <b>{wo ? s.writeoffNames[wo] : item.writeoff || "—"}</b></span>
          <span>{s.cost}: <b>{item.cost === null ? "—" : item.cost.toFixed(2) + " ₾"}</b></span>
          {item.from && <span>{s.validFrom}: <b>{item.from.split("-").reverse().join(".")}</b></span>}
        </div>
      )}
    </div>
  );
}

function SemiTab({ t, guard }) {
  const s = t.semi;
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState("");
  const [sort, setSort] = useState({ key: "name", dir: 1 });
  const seq = useRef(0);

  const load = useCallback(async (fresh, tries = 0, last = null) => {
    const n = ++seq.current;
    setBusy(true);
    try {
      const r = await guard(() => api("/api/semi" + (fresh ? "?fresh=1" : "")));
      if (n !== seq.current) return;
      setData(r); setErr(""); setBusy(false);
      // Syrve's cost prices come a batch at a time: ask again while some are missing and it is moving
      if (r.pending > 0 && tries < 8 && r.pending !== last) setTimeout(() => { if (n === seq.current) load(false, tries + 1, r.pending); }, 1500);
    } catch (e) { if (n === seq.current) { setErr(e.message); setBusy(false); } }
  }, [guard]);
  useEffect(() => { load(false); }, [load]);

  if (!data) return <div className="card">{err ? <div className="empty error-text">{s.error}{err}</div> : <Empty>{t.loading}</Empty>}</div>;

  const byId = new Map(data.items.map((i) => [i.id, i]));
  const qn = norm(q);
  const val = (i, k) => (k === "name" ? i.name : i[k] ?? -1);
  const rows = data.items.filter((i) => !qn || norm(i.name).includes(qn) || norm(i.sku).includes(qn))
    .sort((a, b) => { const x = val(a, sort.key), y = val(b, sort.key); return (typeof x === "string" ? x.localeCompare(y) : x - y) * sort.dir || a.name.localeCompare(b.name); });
  const head = (key, label, right) => (
    <th className={(right ? "r " : "") + "sortable" + (sort.key === key ? " on" : "")} onClick={() => setSort(sort.key === key ? { key, dir: -sort.dir } : { key, dir: key === "name" ? 1 : -1 })}>
      {label}<span className="sort-mark">{sort.key === key ? (sort.dir < 0 ? " ▼" : " ▲") : ""}</span>
    </th>
  );
  const errors = Object.values(data.errors || {}).filter(Boolean).join(" · ");
  const withRecipe = data.items.filter((i) => !i.noRecipe).length;

  return (
    <>
      <div className="kpis">
        <div className="card kpi"><div className="kpi-label">{s.kpi.items}</div><div className="kpi-value">{data.items.length}</div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.withRecipe}</div><div className="kpi-value">{withRecipe}</div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.pending}</div><div className="kpi-value">{data.pending ? data.pending : "✓"}</div>
          {data.pending > 0 && <div className="muted small">{s.pendingNote}</div>}</div>
      </div>
      {errors && <div className="card notice error-text">{s.error}{errors}</div>}
      <div className="card table-card">
        <div className="toolbar inner">
          <input className="input grow" placeholder={s.search} value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn-outline" disabled={busy} onClick={() => load(true)}>{t.stock.refresh}</button>
        </div>
        <div className="table-scroll">
          <table className="table usage-table semi-table">
            <thead><tr>
              <th className="r">#</th>{head("name", s.col.name)}<th>{s.col.unit}</th>
              {head("out", s.col.norm, true)}{head("outKg", s.col.output, true)}{head("cost", s.col.recipeCost, true)}{head("perUnit", s.col.perUnitRow, true)}{head("perKg", s.col.perKgRow, true)}
            </tr></thead>
            <tbody>
              {rows.flatMap((i, k) => [
                <tr key={i.id} className={"usage-row" + (open === i.id ? " row-open" : "")} onClick={() => setOpen(open === i.id ? "" : i.id)}>
                  <td className="r muted mono">{k + 1}</td>
                  <td className="strong"><span className="caret">{open === i.id ? "▾" : "▸"}</span>{i.name}{i.sku && <span className="muted small"> · {i.sku}</span>}
                    {i.noRecipe && <span className="tag">{s.noRecipe}</span>}</td>
                  <td className="muted">{i.unit}</td>
                  <td className="r mono">{i.out === null ? "—" : qtyStr(i.out)}</td>
                  <td className="r mono">{i.outKg === undefined ? "—" : fmtQ(i.outKg) + " " + s.kg}</td>
                  <td className="r mono strong">{i.cost === null || i.cost === undefined ? "—" : money(i.cost)}</td>
                  <td className="r mono">{i.perUnit === null || i.perUnit === undefined ? "—" : money(i.perUnit)}</td>
                  <td className="r mono">{i.perKg === null || i.perKg === undefined ? "—" : money(i.perKg)}</td>
                </tr>,
                open === i.id && (
                  <tr key={i.id + ":r"} className="sub"><td colSpan={8}>
                    {i.noRecipe ? <div className="muted small">{s.noRecipeLong}</div> : <SemiRecipe t={t} item={i} byId={byId} />}
                  </td></tr>
                ),
              ])}
            </tbody>
          </table>
        </div>
        {!rows.length && <Empty>{s.empty}</Empty>}
        <div className="muted small table-foot">{s.note}</div>
      </div>
    </>
  );
}

// ── Report: „საქონლის ხარჯი“ (stock used, from Syrve) ───────────────────────

const pad2 = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
// the quick periods, from today ("YYYY-MM-DD")
function reportPresets(today) {
  const d = new Date(today + "T12:00:00");
  const wd = (d.getDay() + 6) % 7; // Monday = 0
  const monday = new Date(d); monday.setDate(d.getDate() - wd);
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const prevFirst = new Date(d.getFullYear(), d.getMonth() - 1, 1), prevLast = new Date(d.getFullYear(), d.getMonth(), 0);
  const yest = new Date(d); yest.setDate(d.getDate() - 1);
  return {
    today: [today, today], yesterday: [isoDay(yest), isoDay(yest)], week: [isoDay(monday), today],
    month: [isoDay(first), today], lastMonth: [isoDay(prevFirst), isoDay(prevLast)],
  };
}
const TYPE_KIND = (type) => (type === "PREPARED" ? "semi" : type === "GOODS" ? "goods" : "other");

// One product of the report: every delivery (never summed) and the dishes it went into.
function UsageDetail({ t, guard, item, range }) {
  const d = t.report.det;
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    let live = true;
    setData(null); setErr("");
    const qs = new URLSearchParams({ id: item.id, from: range[0], to: range[1] });
    guard(() => api("/api/report/usage/item?" + qs)).then((r) => { if (live) setData(r); }).catch((e) => { if (live) setErr(e.message); });
    return () => { live = false; };
  }, [guard, item.id, range[0], range[1]]);
  if (err) return <div className="usage-detail error-text">{d.error}{err}</div>;
  if (!data) return <div className="usage-detail muted small">{t.loading}</div>;
  const u = data.unit || item.unit;
  const fmtDay = (day) => day.split("-").reverse().join(".");
  const restockQty = data.restocks.reduce((a, x) => a + x.qty, 0);
  return (
    <div className="usage-detail">
      <div className="usage-block">
        <div className="section-title">{d.restocks}</div>
        {data.errors?.restocks && <div className="error-text small">{d.error}{data.errors.restocks}</div>}
        {data.restocks.length ? (
          <div className="table-scroll">
            <table className="table mini">
              <thead><tr><th>{d.col.day}</th><th>{d.col.num}</th><th>{d.col.supplier}</th><th className="r">{d.col.qty}</th><th className="r">{d.col.price}</th><th className="r">{d.col.sum}</th></tr></thead>
              <tbody>
                {data.restocks.map((x, i) => (
                  <tr key={x.num + ":" + i}>
                    <td className="nowrap mono">{fmtDay(x.day)}</td><td className="mono">{x.num || "—"}</td><td>{x.supplier || "—"}</td>
                    <td className="r mono nowrap strong">{qtyStr(x.qty)} {u}</td><td className="r mono nowrap">{money(x.price)}</td><td className="r mono nowrap">{money(x.sum)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td colSpan={3} className="strong">{d.restockTotal(data.restocks.length, qtyStr(restockQty) + " " + u)}</td><td></td><td></td>
                <td className="r mono nowrap strong">{money(data.restocks.reduce((a, x) => a + x.sum, 0))}</td></tr></tfoot>
            </table>
          </div>
        ) : <div className="muted small">{d.noRestocks}</div>}
      </div>
      <div className="usage-block">
        <div className="section-title">{d.dishes}</div>
        {data.errors?.dishes && <div className="error-text small">{d.error}{data.errors.dishes}</div>}
        {data.dishes.length ? (
          <div className="table-scroll">
            <table className="table mini">
              <thead><tr><th>{d.col.dish}</th><th className="r">{d.col.used}</th><th className="r">{d.col.cost}</th><th className="r">{d.col.share}</th></tr></thead>
              <tbody>
                {data.dishes.map((x) => (
                  <tr key={x.name}>
                    <td>{x.name}</td><td className="r mono nowrap strong">{qtyStr(x.qty)} {u}</td><td className="r mono nowrap">{money(x.cost)}</td>
                    <td className="r mono nowrap">{data.used.qty ? (x.qty / data.used.qty * 100).toFixed(1) + "%" : "—"}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td className="strong">{d.usedTotal}</td><td className="r mono nowrap strong">{qtyStr(data.used.qty)} {u}</td><td className="r mono nowrap strong">{money(data.used.cost)}</td><td></td></tr></tfoot>
            </table>
          </div>
        ) : <div className="muted small">{d.noDishes}</div>}
      </div>
    </div>
  );
}

function ReportTab({ t, guard }) {
  const r = t.report;
  const todayStr = isoDay(new Date());
  const presets = reportPresets(todayStr);
  const [range, setRange] = useState(presets.month);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [kind, setKind] = useState("");
  const [sort, setSort] = useState({ key: "qty", dir: -1 }); // -1 = highest first
  const [open, setOpen] = useState(""); // the product whose restocks and dishes are shown
  const seq = useRef(0);

  const load = useCallback(async (fresh) => {
    const n = ++seq.current;
    setBusy(true);
    const qs = new URLSearchParams({ from: range[0], to: range[1] });
    if (fresh) qs.set("fresh", "1");
    try {
      const res = await guard(() => api("/api/report/usage?" + qs));
      if (n === seq.current) { setData(res); setErr(""); }
    } catch (e) { if (n === seq.current) setErr(e.message); }
    if (n === seq.current) setBusy(false);
  }, [guard, range[0], range[1]]);
  useEffect(() => { load(false); }, [load]);

  const preset = Object.keys(presets).find((k) => presets[k][0] === range[0] && presets[k][1] === range[1]) || "";
  const setFrom = (v) => v && setRange([v, v > range[1] ? v : range[1]]);
  const setTo = (v) => v && setRange([v < range[0] ? v : range[0], v > todayStr ? todayStr : v]);

  const toolbar = (
    <div className="toolbar stock-days report-days">
      <div className="segmented">
        {["today", "yesterday", "week", "month", "lastMonth"].map((k) => (
          <button key={k} className={preset === k ? "on" : ""} onClick={() => setRange(presets[k])}>{r.presets[k]}</button>
        ))}
      </div>
      <input type="date" className="input" aria-label={r.from} title={r.from} max={todayStr} value={range[0]} onChange={(e) => setFrom(e.target.value)} />
      <span className="muted">–</span>
      <input type="date" className="input" aria-label={r.to} title={r.to} max={todayStr} value={range[1]} onChange={(e) => setTo(e.target.value)} />
      {busy && <span className="muted small">{t.loading}</span>}
    </div>
  );

  if (!data) {
    return <>{toolbar}<div className="card">{err ? <div className="empty error-text">{r.error}{err}</div> : <Empty>{t.loading}</Empty>}</div></>;
  }

  const days = data.days || 0;
  const total = data.total || 0;
  const groups = [...new Set(data.items.map((i) => i.group).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const qn = norm(q);
  const value = (i, key) => key === "avg" ? (days ? i.qty / days : 0) : key === "share" ? (total ? i.cost / total : 0) : i[key];
  const rows = data.items
    .filter((i) => !qn || norm(i.name).includes(qn) || norm(i.group).includes(qn))
    .filter((i) => !group || i.group === group)
    .filter((i) => !kind || TYPE_KIND(i.type) === kind)
    .sort((a, b) => {
      const x = value(a, sort.key), y = value(b, sort.key);
      const c = typeof x === "string" ? String(x).localeCompare(String(y)) : x - y;
      return c * sort.dir || a.name.localeCompare(b.name);
    });
  const shownCost = rows.reduce((a, i) => a + i.cost, 0);
  const head = (key, label, right) => (
    <th className={(right ? "r " : "") + "sortable" + (sort.key === key ? " on" : "")} aria-sort={sort.key === key ? (sort.dir < 0 ? "descending" : "ascending") : "none"}
      onClick={() => setSort(sort.key === key ? { key, dir: -sort.dir } : { key, dir: typeof value(data.items[0] || {}, key) === "string" ? 1 : -1 })}>
      {label}<span className="sort-mark">{sort.key === key ? (sort.dir < 0 ? " ▼" : " ▲") : ""}</span>
    </th>
  );
  const exportCsv = () => downloadCsv(`usage-${range[0]}_${range[1]}.csv`,
    [r.col.name, r.col.group, r.col.unit, r.col.qty, r.col.cost, r.col.avg, r.col.share],
    rows.map((i) => [i.name, i.group, i.unit, i.qty, i.cost, days ? Math.round(i.qty / days * 1000) / 1000 : "", total ? Math.round(i.cost / total * 10000) / 100 : ""]));

  return (
    <>
      {toolbar}
      <div className="kpis">
        <div className="card kpi"><div className="kpi-label">{r.kpi.cost}</div><div className="kpi-value">{money(total)}</div></div>
        <div className="card kpi"><div className="kpi-label">{r.kpi.items}</div><div className="kpi-value">{data.items.length}</div></div>
        <div className="card kpi"><div className="kpi-label">{r.kpi.days}</div><div className="kpi-value">{days}</div></div>
        <div className="card kpi"><div className="kpi-label">{r.kpi.perDay}</div><div className="kpi-value">{days ? money(total / days) : "—"}</div></div>
      </div>
      {err && <div className="card notice error-text">{r.error}{err}</div>}

      <div className="card table-card">
        <div className="toolbar inner">
          <input className="input grow" placeholder={r.search} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={group} onChange={(e) => setGroup(e.target.value)} aria-label={r.col.group}>
            <option value="">{r.allGroups}</option>
            {groups.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <select className="input" value={kind} onChange={(e) => setKind(e.target.value)} aria-label={r.type}>
            <option value="">{r.kinds.all}</option>
            <option value="goods">{r.kinds.goods}</option>
            <option value="semi">{r.kinds.semi}</option>
            <option value="other">{r.kinds.other}</option>
          </select>
          <select className="input" value={sort.key + ":" + sort.dir} aria-label={r.sortBy}
            onChange={(e) => { const [key, dir] = e.target.value.split(":"); setSort({ key, dir: Number(dir) }); }}>
            <option value="qty:-1">{r.sorts.most}</option>
            <option value="qty:1">{r.sorts.least}</option>
            <option value="cost:-1">{r.sorts.costMost}</option>
            <option value="cost:1">{r.sorts.costLeast}</option>
          </select>
          <button className="btn-outline" onClick={exportCsv}>{t.csv}</button>
          <button className="btn-outline" disabled={busy} onClick={() => load(true)}>{t.stock.refresh}</button>
        </div>
        <div className="table-scroll">
          <table className="table usage-table">
            <thead>
              <tr>
                <th className="r">#</th>
                {head("name", r.col.name)}{head("group", r.col.group)}<th>{r.col.unit}</th>
                {head("qty", r.col.qty, true)}{head("cost", r.col.cost, true)}{head("avg", r.col.avg, true)}{head("share", r.col.share, true)}
              </tr>
            </thead>
            <tbody>
              {rows.flatMap((i, k) => [
                <tr key={i.id} className={"usage-row" + (open === i.id ? " row-open" : "")} onClick={() => setOpen(open === i.id ? "" : i.id)}>
                  <td className="r muted mono">{k + 1}</td>
                  <td className="strong"><span className="caret">{open === i.id ? "▾" : "▸"}</span>{i.name}{TYPE_KIND(i.type) === "semi" && <span className="tag">{r.semiTag}</span>}</td>
                  <td className="muted">{i.group || "—"}</td>
                  <td className="muted">{i.unit}</td>
                  <td className="r mono nowrap strong">{qtyStr(i.qty)}</td>
                  <td className="r mono nowrap">{money(i.cost)}</td>
                  <td className="r mono nowrap">{days ? qtyStr(i.qty / days) : "—"}</td>
                  <td className="r mono nowrap">{total ? (i.cost / total * 100).toFixed(1) + "%" : "—"}</td>
                </tr>,
                open === i.id && (
                  <tr key={i.id + ":d"} className="sub"><td colSpan={8}><UsageDetail t={t} guard={guard} item={i} range={range} /></td></tr>
                ),
              ])}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr>
                  <td></td><td className="strong">{r.totalRow(rows.length)}</td><td></td><td></td><td></td>
                  <td className="r mono nowrap strong">{money(shownCost)}</td><td></td>
                  <td className="r mono nowrap">{total ? (shownCost / total * 100).toFixed(1) + "%" : "—"}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        {!rows.length && <Empty>{r.empty}</Empty>}
        <div className="muted small table-foot">{r.note}</div>
      </div>
    </>
  );
}

// ── Storage (Syrve stock) ────────────────────────────────────────────────────

const PRIORITIES = ["red", "yellow", "cyan"];
const PRIO_RANK = { red: 0, yellow: 1, cyan: 2 };
const MAX_STOCK_ROWS = 300;
const isLow = (it) => it.min !== null && it.live <= it.min;

function PrioPicker({ t, value, onChange, readOnly }) {
  return (
    <div className="prio-pick">
      {PRIORITIES.map((p) => (
        <button key={p} className={"prio-dot p-" + p + (value === p ? " on" : "")} title={t.stock.prioNames[p]} disabled={readOnly}
          aria-label={t.stock.prioNames[p]} aria-pressed={value === p} onClick={() => onChange(value === p ? "" : p)} />
      ))}
    </div>
  );
}

// A number that saves when you leave the field or press Enter.
function NumInput({ value, placeholder, title, onSave }) {
  const shown = value === null || value === undefined ? "" : qtyStr(value);
  const [v, setV] = useState(shown);
  useEffect(() => setV(shown), [shown]);
  const commit = () => { if (v.trim() !== shown) onSave(v.trim()); };
  return (
    <input className="input num-input mono" inputMode="decimal" value={v} placeholder={placeholder} title={title}
      onChange={(e) => setV(e.target.value)} onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); if (e.key === "Escape") { setV(shown); } }} />
  );
}

function StockLink({ t, item, products, onSave, readOnly }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    const value = item.noLink ? "none" : item.link && !item.link.auto ? String(item.link.id) : "";
    return (
      <select className="input link-select" autoFocus value={value} onBlur={() => setEditing(false)}
        onChange={(e) => { setEditing(false); onSave(e.target.value); }}>
        <option value="">{t.stock.autoOpt}</option>
        <option value="none">{t.stock.unlinkOpt}</option>
        {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    );
  }
  return (
    <div className="muted small">
      {item.link ? <>{t.stock.linked} {item.link.name}{item.link.auto && <span className="tag">{t.stock.autoLinked}</span>}</> : t.stock.noLink}
      {!readOnly && <>{" "}<button className="link-btn" onClick={() => setEditing(true)}>{t.stock.changeLink}</button></>}
    </div>
  );
}

const signed = (n) => (n > 0 ? "+" : "") + qtyStr(n);
const isZero = (n) => Math.abs(num(n)) < 0.0005;
const dmy = (day) => (day ? String(day).slice(0, 10).split("-").reverse().join(".") : "");
// "YYYY-MM-DDTHH:MM" → "dd.mm.yyyy HH:MM" (no time at midnight)
const stampStr = (at) => (at ? dmy(at) + (at.slice(11, 16) && at.slice(11, 16) !== "00:00" ? " " + at.slice(11, 16) : "") : "");
// "YYYY-MM-DD" moved by n days
const shiftDay = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);

// ── Excel (SheetJS, loaded only when a file is made or read) ──────────────────

const XLSX_URL = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
let xlsxLoading = null;
function loadXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!xlsxLoading) {
    xlsxLoading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = XLSX_URL;
      s.onload = () => (window.XLSX ? resolve(window.XLSX) : reject(new Error("xlsx")));
      s.onerror = () => { xlsxLoading = null; reject(new Error("xlsx")); };
      document.head.appendChild(s);
    });
  }
  return xlsxLoading;
}

// The stocktake sheet: everything we know now, with an empty „ფაქტიური“ column to fill in.
async function exportStocktake(t, items, today) {
  const X = await loadXlsx();
  const h = t.stock.my.xl;
  const aoa = [[h.name, h.group, h.unit, "Syrve", "MyStorage", h.counted, "ID"],
    ...items.map((it) => [it.name, it.group || "", it.unit, it.syrveAll ?? it.syrve, it.my === null ? "" : it.my, "", it.id])];
  const ws = X.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 42 }, { wch: 18 }, { wch: 8 }, { wch: 10 }, { wch: 11 }, { wch: 12 }, { wch: 38 }];
  const wb = X.utils.book_new();
  X.utils.book_append_sheet(wb, ws, h.sheet);
  X.writeFile(wb, `focacceria-stocktake-${today}.xlsx`);
}

// ── stocktake parser (pure: tests/test-stockform.mjs reads it from this file) ──
// sheets: [[row, …], …] → { rows: [{ id, name, counted }], date: "YYYY-MM-DD" | "", syrveForm, sheets }
// Two layouts are read:
// - our ⬇ Excel sheet: header „პროდუქტი“ … „ფაქტიური“ … „ID“ (ID wins over the name); empty = not counted;
// - Syrve's printed counting form („ინვენტარიზაციის ფორმა“): the header has „ფაქტიური ნაშთი“, the names sit
//   one row below under „დასახელება“, goods and semi-finished goods are on separate sheets (all are read),
//   the date is next to „თარიღიზე:“; an empty count = 0 (the owner's rule for this form).
const COUNTED_RE = /ფაქტიური|counted/i;
function sheetDate(v) {
  if (typeof v === "number" && v > 30000 && v < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000).toISOString().slice(0, 10);
  const s = String(v ?? "").trim();
  let m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
}
function parseStocktake(sheets) {
  const rows = [];
  let date = "", syrveForm = false, used = 0;
  const find = (row, re) => (row || []).findIndex((c) => re.test(String(c ?? "").trim()));
  for (const aoa of sheets) {
    const h = aoa.findIndex((r) => (r || []).some((c) => COUNTED_RE.test(String(c ?? ""))));
    if (h < 0) continue;
    if (!date) {
      for (const r of aoa.slice(0, h)) {
        const k = find(r, /თარიღ|^date/i);
        if (k < 0) continue;
        for (const c of r.slice(k + 1)) { date = sheetDate(c); if (date) break; }
        if (date) break;
      }
    }
    const cc = find(aoa[h], COUNTED_RE);
    let ci = find(aoa[h], /^id$/i), cn = find(aoa[h], /პროდუქტი|product|name/i), first = h + 1, form = false;
    if (ci < 0 && cn < 0) {
      for (let k = h; k < Math.min(h + 3, aoa.length); k++) {
        const j = find(aoa[k], /^დასახელება$/i);
        if (j >= 0) { cn = j; first = k + 1; form = true; break; }
      }
    }
    if (ci < 0 && cn < 0) continue;
    used++;
    if (form) syrveForm = true;
    for (const r of aoa.slice(first)) {
      if (!r) continue;
      const id = ci >= 0 ? String(r[ci] ?? "").trim() : "", name = cn >= 0 ? String(r[cn] ?? "").trim() : "";
      if (!id && !name) continue;
      let counted = String(r[cc] ?? "").trim();
      // Syrve's form repeats its header rows at each printed page break
      if (/^დასახელება$/i.test(name) || COUNTED_RE.test(counted)) continue;
      if (form && counted === "") counted = "0";
      rows.push({ id, name, counted });
    }
  }
  return { rows, date, syrveForm, sheets: used };
}
// ── end of the stocktake parser ──

const MAX_KEEP = 3 * 1024 * 1024; // files up to 3 MB are kept with their stocktake
function toBase64(buf) {
  const b = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
}
// A chosen file → parsed rows + the file itself (base64) to keep with the stocktake.
async function readStocktake(file) {
  const X = await loadXlsx();
  const buf = await file.arrayBuffer();
  const wb = X.read(buf, { type: "array" });
  const res = parseStocktake(wb.SheetNames.map((n) => X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: "" })));
  if (!res.sheets) throw new Error("no_header");
  res.data = buf.byteLength <= MAX_KEEP ? toBase64(buf) : "";
  return res;
}

function ImportModal({ t, guard, today, started, onDone, onClose }) {
  const s = t.stock.my;
  const [rows, setRows] = useState(null);
  const [file, setFile] = useState("");
  const [info, setInfo] = useState(null); // { syrveForm, sheets, dateFromFile, data }
  const [day, setDay] = useState(today);
  const [mode, setMode] = useState("open");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setErr(""); setRows(null); setInfo(null);
    try {
      const res = await readStocktake(f);
      setRows(res.rows); setFile(f.name);
      const fromFile = !!res.date && res.date <= today;
      if (fromFile) setDay(res.date);
      setInfo({ syrveForm: res.syrveForm, sheets: res.sheets, dateFromFile: fromFile, data: res.data });
    }
    catch (x) { setErr(s.errors[x.message] || x.message); }
  };
  const counted = rows ? rows.filter((r) => r.counted !== "").length : 0;
  const go = async () => {
    setBusy(true); setErr("");
    try { onDone(await guard(() => api("/api/stock/my", { action: "import", day, mode, file, rows, data: info?.data || undefined }))); }
    catch (x) { setErr(s.errors[x.message] || x.message); setBusy(false); }
  };
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card modal">
        <div className="modal-head">
          <div className="strong big">{s.importTitle}</div>
          <button className="x-plain" onClick={onClose}>×</button>
        </div>
        <div className="muted small my-import-note">{started ? s.importLater : s.importFirst}</div>
        <label className="field">
          <span className="field-label">{s.file}</span>
          <input className="input" type="file" accept=".xlsx,.xls,.csv" onChange={pick} />
        </label>
        {rows && <div className="small">{s.readRows(rows.length, counted)}</div>}
        {info?.syrveForm && <div className="muted small">{s.formNote(info.sheets)}</div>}
        {info?.data && <div className="muted small">{s.fileKept}</div>}
        <div className="my-import-when">
          <label className="field">
            <span className="field-label">{s.countDay}</span>
            <input className="input" type="date" max={today} value={day} onChange={(e) => { setDay(e.target.value || today); setInfo((i) => i && { ...i, dateFromFile: false }); }} />
            {info?.dateFromFile && <span className="muted small">{s.dateFromFile}</span>}
          </label>
          <div className="segmented">
            {["open", "close"].map((m) => <button key={m} className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{s.modes[m]}</button>)}
          </div>
        </div>
        {err && <div className="error-text small">{err}</div>}
        <div className="my-foot">
          <button className="btn-outline" onClick={onClose}>{s.cancel}</button>
          <button className="btn-dark" disabled={busy || !counted} onClick={go}>{busy ? t.loading : s.doImport}</button>
        </div>
      </div>
    </div>
  );
}

// The PriceCheck products whose approved waybills count for a storage item.
function ProdLinks({ t, prods, products, readOnly, onSave }) {
  const s = t.stock.my;
  const [adding, setAdding] = useState(false);
  const pById = new Map(products.map((p) => [p.id, p]));
  return (
    <div className="rs-prods">
      <span className="muted small">{prods.length ? s.prods : s.noProds}</span>
      {prods.map((id) => {
        const p = pById.get(id);
        return (
          <span key={id} className="chip">
            {p ? p.name : "#" + id}{p && <span className="muted"> · {p.supplier || "—"} · {p.code || s.noCode}</span>}
            {!readOnly && <button className="chip-x" title={s.remove} aria-label={s.remove} onClick={() => onSave(prods.filter((x) => x !== id))}>✕</button>}
          </span>
        );
      })}
      {!readOnly && (adding ? (
        <select className="input link-select" autoFocus value="" onBlur={() => setAdding(false)}
          onChange={(e) => { setAdding(false); if (e.target.value) onSave([...prods, Number(e.target.value)]); }}>
          <option value="">—</option>
          {products.filter((p) => !prods.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}{p.supplier ? " · " + p.supplier : ""}</option>)}
        </select>
      ) : <button className="link-btn" onClick={() => setAdding(true)}>{s.add}</button>)}
    </div>
  );
}

// One item's MyStorage: how it is made up, and every movement in a period.
function MyItemDetail({ t, guard, item, t0, today, products, onSaveProds }) {
  const s = t.stock.my;
  const [from, setFrom] = useState(() => { const d = shiftDay(today, -30); return t0 && t0 > d ? t0 : d; });
  const [to, setTo] = useState(today);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    try { setD(await guard(() => api(`/api/stock/my/item?id=${encodeURIComponent(item.id)}&from=${from}&to=${to}`))); setErr(""); }
    catch (e) { setErr(e.message); }
  }, [guard, item.id, from, to]);
  useEffect(() => { load(); }, [load]);
  const u = item.unit, p = item.myParts;
  const detail = (m) => {
    if (m.kind === "in") return <>№ {m.n} · {m.seller} — {m.name} <span className="mono">{qtyStr(m.raw)} {m.rawUnit}</span>
      {m.how && s.how[m.how] && <span className="tag">{s.how[m.how]}</span>}</>;
    if (m.kind === "buy") return <>{m.by} — {m.name} <span className="mono">{m.raw === null ? "" : qtyStr(m.raw)} {m.rawUnit}</span>{m.total ? <span className="muted"> · {qtyStr(m.total)} ₾</span> : null}</>;
    if (m.kind === "cook") return <>{m.by} — {m.name}</>;
    if (m.kind === "used") return <>{m.by} — {s.usedFor(m.name)}</>;
    if (m.kind === "sale" && m.semi) return <span className="muted">{s.moveNote.semiSale}</span>;
    if (m.kind === "edit") return <>{m.from === null ? "—" : qtyStr(m.from)} → {qtyStr(m.to)} {u}{m.note && <span className="tag">{m.note.startsWith("= ") ? s.fromTake(dmy(m.note.slice(2))) : m.note}</span>}</>;
    return <span className="muted">{s.moveNote[m.kind]}</span>;
  };
  return (
    <div className="rs-detail">
      {p && (
        <div className="rs-sum">
          <div>
            <div className="rs-line"><span>{s.parts.base}</span><span className="mono">{p.base === null ? "—" : qtyStr(p.base) + " " + u}</span></div>
            <div className="rs-line"><span>{s.parts.in}</span><span className="mono">+{qtyStr(p.in)} {u}</span></div>
            <div className="rs-line"><span>{s.parts.buy}</span><span className="mono">+{qtyStr(p.buy || 0)} {u}</span></div>
            <div className="rs-line"><span>{s.parts.cook}</span><span className="mono">{signed(p.cook || 0)} {u}</span></div>
            <div className="rs-line"><span>{s.parts.sale}</span><span className="mono">−{qtyStr(p.sale)} {u}</span></div>
            <div className="rs-line"><span>{s.parts.wo}</span><span className="mono">−{qtyStr(p.wo)} {u}</span></div>
            <div className="rs-line"><span>{s.parts.edit}</span><span className="mono">{signed(p.edit)} {u}</span></div>
            <div className="rs-line strong"><span>MyStorage</span><span className="mono">{qtyStr(item.my)} {u}</span></div>
          </div>
        </div>
      )}
      {p && p.warn > 0 && <div className="warn-line small">{s.warn(p.warn)}</div>}
      {t0 ? (
        <div className="toolbar my-range">
          <span className="muted small">{s.period}</span>
          <input type="date" className="input" min={t0} max={to} value={from} onChange={(e) => setFrom(e.target.value || t0)} />
          <span className="muted">—</span>
          <input type="date" className="input" min={from} max={today} value={to} onChange={(e) => setTo(e.target.value || today)} />
        </div>
      ) : <div className="muted small">{s.notStartedItem}</div>}
      {err && <div className="error-text small">{err}</div>}
      {!d ? <div className="muted small">{t.loading}</div> : t0 && (d.moves.length ? (
        <div className="table-scroll">
          <table className="table mini my-moves">
            <thead><tr><th>{s.col.date}</th><th>{s.col.move}</th><th>{s.col.detail}</th><th className="r">{s.col.change}</th><th className="r">{s.col.after}</th></tr></thead>
            <tbody>
              {d.moves.map((m, i) => (
                <tr key={i}>
                  <td className="nowrap mono">{m.kind === "sale" || m.kind === "wo" ? dmy(m.at) : stampStr(m.at)}</td>
                  <td className="nowrap"><span className={"pill mv-" + m.kind}>{s.kinds[m.kind]}</span></td>
                  <td>{detail(m)}</td>
                  <td className="r mono nowrap">{m.qty === null ? <span className="red-text" title={s.warnLine}>⚠</span> : m.kind === "start" ? qtyStr(m.qty) + " " + u : signed(m.qty) + " " + u}</td>
                  <td className="r mono nowrap strong">{qtyStr(m.after)} {u}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <div className="muted small">{s.noMoves}</div>)}
      <ProdLinks t={t} prods={d?.prods || []} products={products} onSave={async (list) => { await onSaveProds(list); load(); }} />
    </div>
  );
}

// Open mismatch lines of one stocktake, one side (Syrve or MyStorage).
function MissBlock({ t, take, side, lines, onAct }) {
  const s = t.stock.my;
  return (
    <div className="card my-miss">
      <div className="my-miss-head">
        <div><b>{side === "s" ? s.missSyrve : s.missMy}</b> <span className="muted small">· {s.takeOf(dmy(take.day), s.modes[take.mode])} · {lines.length}</span></div>
        <button className="btn-outline" onClick={() => onAct({ action: "confirm", take: take.id, side, ids: lines.map((l) => l.id) })}>{s.confirmAll}</button>
      </div>
      <div className="table-scroll">
        <table className="table mini">
          <thead><tr><th>{s.col.product}</th><th className="r">{s.col.counted}</th><th className="r">{side === "s" ? "Syrve" : "MyStorage"}</th><th className="r">{s.col.diff}</th><th></th></tr></thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id}>
                <td className="strong">{l.name}</td>
                <td className="r mono nowrap">{qtyStr(l.counted)} {l.unit}</td>
                <td className="r mono nowrap">{qtyStr(l.other)} {l.unit}</td>
                <td className={"r mono nowrap " + (l.diff < 0 ? "red-text" : "s-ok")}>{signed(l.diff)}</td>
                <td className="r nowrap">
                  {side === "m" && <button className="link-btn" title={s.fixHint} onClick={() => onAct({ action: "fix", take: take.id, id: l.id })}>{s.fix}</button>}
                  {" "}<button className="btn-outline" onClick={() => onAct({ action: "confirm", take: take.id, side, ids: [l.id] })}>{s.confirm}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MyHistory({ t, ov, onAct }) {
  const s = t.stock.my;
  const archived = ov.takes.flatMap((tk) => tk.lines.filter((l) => l.done).map((l) => ({ ...l, take: tk })))
    .sort((a, b) => b.done.localeCompare(a.done));
  const del = (tk, i) => {
    if (i !== 0) return;
    if (confirm(tk.first ? s.deleteFirst : s.deleteOne(dmy(tk.day)))) onAct({ action: "delete", take: tk.id });
  };
  return (
    <div className="my-history">
      <div className="card table-card">
        <div className="strong my-title">{s.hist.takes}</div>
        {ov.takes.length ? (
          <div className="table-scroll"><table className="table mini">
            <thead><tr><th>{s.col.date}</th><th>{s.col.file}</th><th className="r">{s.col.rows}</th><th className="r">{s.missSyrve}</th><th className="r">{s.missMy}</th><th></th></tr></thead>
            <tbody>
              {ov.takes.map((tk, i) => (
                <tr key={tk.id}>
                  <td className="nowrap">{dmy(tk.day)} · {s.modes[tk.mode]}{tk.first && <span className="tag">{s.startTag}</span>}<div className="muted small">{s.importedAt} {stampStr(tk.at)}</div></td>
                  <td>{tk.hasFile ? <a href={`/api/stock/my/file?take=${encodeURIComponent(tk.id)}`} download={tk.file || true} title={s.download}>⬇ {tk.file || s.download}</a> : (tk.file || "—")}{tk.miss.length > 0 && <div className="warn-text small" title={tk.miss.join(", ")}>{s.missRows(tk.miss.length)}</div>}</td>
                  <td className="r mono">{tk.count}</td>
                  <td className="r mono">{tk.lines.filter((l) => l.side === "s").length}</td>
                  <td className="r mono">{tk.first ? "—" : tk.lines.filter((l) => l.side === "m").length}</td>
                  <td className="r">{i === 0 && <button className="link-btn red-text" onClick={() => del(tk, i)}>{s.del}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <Empty>{s.hist.noTakes}</Empty>}
      </div>
      <div className="card table-card">
        <div className="strong my-title">{s.hist.archived}</div>
        {archived.length ? (
          <div className="table-scroll"><table className="table mini">
            <thead><tr><th>{s.col.product}</th><th>{s.col.take}</th><th className="r">{s.col.counted}</th><th className="r">{s.col.other}</th><th className="r">{s.col.diff}</th><th>{s.col.confirmed}</th></tr></thead>
            <tbody>
              {archived.map((l) => (
                <tr key={l.take.id + l.side + l.id}>
                  <td className="strong">{l.name}</td>
                  <td className="nowrap">{dmy(l.take.day)}</td>
                  <td className="r mono nowrap">{qtyStr(l.counted)} {l.unit}</td>
                  <td className="r mono nowrap">{l.side === "s" ? "Syrve" : "MyStorage"} {qtyStr(l.other)}</td>
                  <td className="r mono nowrap">{signed(l.diff)}</td>
                  <td className="nowrap muted">{stampStr(l.done)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <Empty>{s.hist.noArchived}</Empty>}
      </div>
      <div className="card table-card">
        <div className="strong my-title">{s.hist.edits}</div>
        {ov.edits.length ? (
          <div className="table-scroll"><table className="table mini">
            <thead><tr><th>{s.col.date}</th><th>{s.col.product}</th><th className="r">{s.col.was}</th><th className="r">{s.col.now}</th><th className="r">{s.col.change}</th><th></th></tr></thead>
            <tbody>
              {ov.edits.map((e, i) => (
                <tr key={i}>
                  <td className="nowrap mono">{stampStr(e.at)}</td>
                  <td className="strong">{e.name}</td>
                  <td className="r mono nowrap">{e.from === null ? "—" : qtyStr(e.from) + " " + e.unit}</td>
                  <td className="r mono nowrap">{qtyStr(e.to)} {e.unit}</td>
                  <td className="r mono nowrap">{signed(e.delta)}</td>
                  <td className="muted small">{e.note && e.note.startsWith("= ") ? s.fromTake(dmy(e.note.slice(2))) : e.note}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <Empty>{s.hist.noEdits}</Empty>}
      </div>
    </div>
  );
}

// ── MyStorage: bazaar purchases and cooked batches (from Telegram) ───────────

const pctChange = (a, b) => (a && b ? Math.round((a / b - 1) * 1000) / 10 : null);
// a price going up is bad (red), down is good (green)
function Change({ v }) {
  if (v === null || v === undefined) return <span className="muted">—</span>;
  if (!v) return <span className="muted">0%</span>;
  return <span className={v > 0 ? "red-text" : "s-ok"}>{v > 0 ? "▲ +" : "▼ "}{v}%</span>;
}

function PeriodBar({ t, today, range, setRange }) {
  const s = t.stock.my.tg;
  const [from, to] = range;
  const len = Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
  const cur = to === today ? { 7: "week", 30: "month", 365: "year" }[len] : null;
  return (
    <div className="toolbar my-range my-period">
      <div className="segmented">
        {[["week", 7], ["month", 30], ["year", 365]].map(([k, d]) => (
          <button key={k} className={cur === k ? "on" : ""} onClick={() => setRange([shiftDay(today, -(d - 1)), today])}>{s.periods[k]}</button>
        ))}
      </div>
      <input type="date" className="input" max={to} value={from} onChange={(e) => e.target.value && setRange([e.target.value, to])} />
      <span className="muted">—</span>
      <input type="date" className="input" min={from} max={today} value={to} onChange={(e) => e.target.value && setRange([from, e.target.value])} />
      <span className="muted small">{s.prevNote}</span>
    </div>
  );
}

// The purchases / batches of a period (and the one before it); asks again while Syrve cost prices are read.
function useMyTg(t, guard, today, reload) {
  const [range, setRange] = useState(() => [shiftDay(today, -29), today]);
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const tries = useRef(0);
  const url = `/api/stock/my/tg?from=${range[0]}&to=${range[1]}`;
  const load = useCallback(async () => {
    try { setD(await guard(() => api(url))); setErr(""); } catch (e) { setErr(e.message); }
  }, [guard, url]);
  useEffect(() => { tries.current = 0; load(); }, [load]);
  useEffect(() => {
    if (!d || !d.pending || tries.current >= 8) return;
    const id = setTimeout(() => { tries.current++; load(); }, 1500);
    return () => clearTimeout(id);
  }, [d, load]);
  const act = async (body) => {
    try { setD(await guard(() => api(url, body))); setErr(""); reload(); }
    catch (e) { setErr(t.stock.my.errors[e.message] || e.message); }
  };
  return { range, setRange, d, err, act };
}

// Telegram lines whose name wasn't recognised (or whose unit couldn't be converted): link or delete.
function TgUnlinked({ t, list, items, onAct }) {
  const s = t.stock.my.tg;
  if (!list.length) return null;
  return (
    <div className="card my-miss my-unlinked">
      <div className="my-miss-head"><div><b>{s.unlinkedTitle}</b> <span className="muted small">· {list.length}</span></div></div>
      <div className="muted small my-sub0">{s.unlinkedNote}</div>
      <div className="table-scroll"><table className="table mini">
        <thead><tr><th>{t.stock.my.col.date}</th><th>{s.col.kind}</th><th>{s.col.written}</th><th>{s.col.link}</th><th></th></tr></thead>
        <tbody>
          {list.map((e) => (
            <tr key={e.kind + e.id}>
              <td className="nowrap mono">{stampStr(e.at)}</td>
              <td className="nowrap">{s.kinds[e.kind]}</td>
              <td>{e.name} <span className="mono">{e.rawQty === null ? "" : qtyStr(e.rawQty)} {e.rawUnit}</span>{e.total ? <span className="muted"> · {qtyStr(e.total)} ₾</span> : null}
                {e.item && e.qty === null && <div className="warn-text small">{s.noUnit}</div>}</td>
              <td>
                <select className="input link-select" value={e.item || ""} onChange={(x) => x.target.value && onAct({ action: "link", kind: e.kind, id: e.id, item: x.target.value })}>
                  <option value="">—</option>
                  {[...items].sort((a, b) => (e.kind === "cook" ? b.semi - a.semi : a.semi - b.semi) || a.name.localeCompare(b.name))
                    .map((it) => <option key={it.id} value={it.id}>{it.name} ({it.unit})</option>)}
                </select>
              </td>
              <td className="r"><button className="link-btn red-text" onClick={() => confirm(s.deleteOne) && onAct({ action: "delete", kind: e.kind, id: e.id })}>{s.del}</button></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </div>
  );
}

function BuysView({ t, guard, today, reload }) {
  const s = t.stock.my.tg;
  const { range, setRange, d, err, act } = useMyTg(t, guard, today, reload);
  const [open, setOpen] = useState("");
  const [q, setQ] = useState("");
  const bar = <PeriodBar t={t} today={today} range={range} setRange={setRange} />;
  if (!d) return <>{bar}<div className="card">{err ? <div className="empty error-text">{err}</div> : <Empty>{t.loading}</Empty>}</div></>;
  const day = (e) => e.at.slice(0, 10);
  const ok = (e) => e.item && e.qty;
  const cur = d.buys.filter((e) => ok(e) && day(e) >= d.from), prev = d.buys.filter((e) => ok(e) && day(e) <= d.prevTo);
  const group = (list) => {
    const g = new Map();
    for (const e of list) {
      const x = g.get(e.item) || { id: e.item, name: e.itemName, unit: e.unit, qty: 0, total: 0, pq: 0, n: 0 };
      x.qty += e.qty; x.n++;
      if (e.total) { x.total += e.total; x.pq += e.qty; }
      g.set(e.item, x);
    }
    return g;
  };
  const gc = group(cur), gp = group(prev);
  const qn = norm(q);
  const rows = [...gc.values()].map((x) => ({ ...x, avg: x.pq ? x.total / x.pq : null, prev: gp.get(x.id)?.pq ? gp.get(x.id).total / gp.get(x.id).pq : null }))
    .filter((x) => !qn || norm(x.name).includes(qn)).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  const sum = (list) => list.reduce((a, e) => a + (e.total || 0), 0);
  const total = sum(cur), totalPrev = sum(prev);
  return (
    <>
      {bar}
      <div className="kpis">
        <div className="card kpi"><div className="kpi-label">{s.kpi.buys}</div><div className="kpi-value">{cur.length}</div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.spent}</div><div className="kpi-value">{money(total)}</div>
          <div className="small">{s.kpi.vsPrev} <Change v={pctChange(total, totalPrev)} /></div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.products}</div><div className="kpi-value">{rows.length}</div></div>
      </div>
      {err && <div className="card notice error-text">{err}</div>}
      <TgUnlinked t={t} list={d.unlinked} items={d.items} onAct={act} />
      <div className="card table-card">
        <div className="toolbar inner"><input className="input grow" placeholder={t.stock.search} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="table-scroll">
          <table className="table stock-table my-tg-table">
            <thead><tr><th>{t.stock.col.name}</th><th className="r">{s.col.bought}</th><th className="r">{s.col.spent}</th>
              <th className="r">{s.col.avg}</th><th className="r">{s.col.prev}</th><th className="r">{s.col.change}</th></tr></thead>
            <tbody>
              {rows.flatMap((x) => {
                const isOpen = open === x.id;
                return [
                  <tr key={x.id} className={isOpen ? "row-open" : ""}>
                    <td><button className="name-btn strong" onClick={() => setOpen(isOpen ? "" : x.id)}><span className="caret">{isOpen ? "▾" : "▸"}</span>{x.name}</button>
                      <span className="muted small"> · {x.n}×</span></td>
                    <td className="r mono nowrap">{qtyStr(x.qty)} {x.unit}</td>
                    <td className="r mono nowrap">{x.total ? x.total.toFixed(2) + " ₾" : "—"}</td>
                    <td className="r mono nowrap strong">{x.avg === null ? "—" : x.avg.toFixed(2) + " ₾/" + x.unit}</td>
                    <td className="r mono nowrap muted">{x.prev === null ? "—" : x.prev.toFixed(2) + " ₾"}</td>
                    <td className="r nowrap"><Change v={pctChange(x.avg, x.prev)} /></td>
                  </tr>,
                  isOpen && (
                    <tr key={x.id + ":l"} className="sub"><td colSpan={6}>
                      <div className="rs-detail"><div className="table-scroll"><table className="table mini">
                        <thead><tr><th>{t.stock.my.col.date}</th><th>{s.col.by}</th><th>{s.col.written}</th><th className="r">{s.col.bought}</th>
                          <th className="r">{s.col.spent}</th><th className="r">{s.col.unitPrice}</th><th></th></tr></thead>
                        <tbody>
                          {d.buys.filter((e) => e.item === x.id && day(e) >= d.from).sort((a, b) => b.at.localeCompare(a.at)).map((e) => (
                            <tr key={e.id}>
                              <td className="nowrap mono">{stampStr(e.at)}</td><td>{e.by}</td>
                              <td>{e.name} <span className="muted mono">{e.rawQty === null ? "" : qtyStr(e.rawQty)} {e.rawUnit}</span></td>
                              <td className="r mono nowrap">{qtyStr(e.qty)} {x.unit}</td>
                              <td className="r mono nowrap">{e.total ? qtyStr(e.total) + " ₾" : "—"}</td>
                              <td className="r mono nowrap">{e.unitPrice === null ? "—" : e.unitPrice.toFixed(2) + " ₾"}</td>
                              <td className="r"><button className="link-btn red-text" onClick={() => confirm(s.deleteOne) && act({ action: "delete", kind: "buy", id: e.id })}>{s.del}</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table></div></div>
                    </td></tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
        {!rows.length && <Empty>{s.noBuys}</Empty>}
        <div className="muted small table-foot">{s.buysNote}</div>
      </div>
    </>
  );
}

function CooksView({ t, guard, today, reload }) {
  const s = t.stock.my.tg;
  const { range, setRange, d, err, act } = useMyTg(t, guard, today, reload);
  const [open, setOpen] = useState("");
  const [q, setQ] = useState("");
  const bar = <PeriodBar t={t} today={today} range={range} setRange={setRange} />;
  if (!d) return <>{bar}<div className="card">{err ? <div className="empty error-text">{err}</div> : <Empty>{t.loading}</Empty>}</div></>;
  const day = (e) => e.at.slice(0, 10);
  const ok = (e) => e.item && e.qty;
  const cur = d.cooks.filter((e) => ok(e) && day(e) >= d.from), prev = d.cooks.filter((e) => ok(e) && day(e) <= d.prevTo);
  const perUnit = (list) => { const c = list.filter((e) => e.cost !== null && !e.partial); const qq = c.reduce((a, e) => a + e.qty, 0); return qq ? c.reduce((a, e) => a + e.cost, 0) / qq : null; };
  const qn = norm(q);
  const rows = d.items.filter((it) => it.semi && (!qn || norm(it.name).includes(qn))).map((it) => {
    const mine = cur.filter((e) => e.item === it.id);
    return { ...it, batches: mine, qty: mine.reduce((a, e) => a + e.qty, 0), avg: perUnit(mine), prev: perUnit(prev.filter((e) => e.item === it.id)),
      last: d.cooks.find((e) => e.item === it.id) || null, shelf: d.shelf[it.id] };
  }).sort((a, b) => b.batches.length - a.batches.length || a.name.localeCompare(b.name));
  const src = s.src;
  return (
    <>
      {bar}
      <div className="kpis">
        <div className="card kpi"><div className="kpi-label">{s.kpi.batches}</div><div className="kpi-value">{cur.length}</div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.cookCost}</div><div className="kpi-value">{money(cur.reduce((a, e) => a + (e.cost || 0), 0))}</div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.semis}</div><div className="kpi-value">{rows.filter((r) => r.batches.length).length} / {rows.length}</div></div>
      </div>
      {err && <div className="card notice error-text">{err}</div>}
      {d.pending > 0 && <div className="card notice muted small">{s.pending(d.pending)}</div>}
      {d.costError && <div className="card notice muted small">{s.costError}{d.costError}</div>}
      <TgUnlinked t={t} list={d.unlinked} items={d.items} onAct={act} />
      <div className="card table-card">
        <div className="toolbar inner"><input className="input grow" placeholder={t.stock.search} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="table-scroll">
          <table className="table stock-table my-tg-table">
            <thead><tr><th>{t.stock.col.name}</th><th className="r">{s.col.cooked}</th><th className="r">{s.col.costUnit}</th><th className="r">{s.col.prev}</th>
              <th className="r">{s.col.change}</th><th className="r" title={s.shelfHint}>{s.col.shelf}</th><th>{s.col.lastBatch}</th></tr></thead>
            <tbody>
              {rows.flatMap((x) => {
                const isOpen = open === x.id;
                return [
                  <tr key={x.id} className={(isOpen ? "row-open" : "") + (x.batches.length ? "" : " my-off")}>
                    <td><button className="name-btn strong" onClick={() => setOpen(isOpen ? "" : x.id)}><span className="caret">{isOpen ? "▾" : "▸"}</span>{x.name}</button>
                      {x.batches.length > 0 && <span className="muted small"> · {x.batches.length}×</span>}</td>
                    <td className="r mono nowrap">{x.qty ? qtyStr(x.qty) + " " + x.unit : "—"}</td>
                    <td className="r mono nowrap strong">{x.avg === null ? "—" : x.avg.toFixed(2) + " ₾/" + x.unit}</td>
                    <td className="r mono nowrap muted">{x.prev === null ? "—" : x.prev.toFixed(2) + " ₾"}</td>
                    <td className="r nowrap"><Change v={pctChange(x.avg, x.prev)} /></td>
                    <td className="r nowrap"><NumInput value={x.shelf ?? null} placeholder="—" title={s.shelfHint} onSave={(days) => act({ action: "shelf", item: x.id, days })} /><span className="unit-label">{s.days}</span></td>
                    <td className="nowrap small">{x.last ? <>{dmy(x.last.at)}{x.last.exp && <span className="muted"> · {s.exp} {dmy(x.last.exp)}</span>}</> : <span className="muted">—</span>}</td>
                  </tr>,
                  isOpen && (
                    <tr key={x.id + ":b"} className="sub"><td colSpan={7}>
                      <div className="rs-detail">
                        {!x.batches.length && <div className="muted small">{s.noBatches}</div>}
                        {x.batches.map((b) => (
                          <div key={b.id} className="my-batch">
                            <div className="my-batch-head">
                              <b>{stampStr(b.at)}</b> · {b.by} · <span className="mono">{qtyStr(b.qty)} {x.unit}</span>
                              {b.exp && <span className="tag">{s.exp} {dmy(b.exp)}</span>}
                              <span className="mono"> · {b.cost === null ? "—" : (b.partial ? "≥ " : "") + b.cost.toFixed(2) + " ₾"}{b.perUnit !== null && !b.partial && <span className="muted"> ({b.perUnit.toFixed(2)} ₾/{x.unit})</span>}</span>
                              <button className="link-btn red-text" onClick={() => confirm(s.deleteOne) && act({ action: "delete", kind: "cook", id: b.id })}>{s.del}</button>
                            </div>
                            {b.lines.length ? (
                              <table className="table mini">
                                <thead><tr><th>{s.col.ingredient}</th><th className="r">{s.col.used}</th><th className="r">{s.col.unitPrice}</th><th className="r">{s.col.cost}</th><th>{s.col.priceFrom}</th></tr></thead>
                                <tbody>{b.lines.map((l) => (
                                  <tr key={l.id}><td>{l.name}</td><td className="r mono nowrap">{qtyStr(l.qty)} {l.unit}</td>
                                    <td className="r mono nowrap">{l.price === null ? "—" : l.price.toFixed(2) + " ₾"}</td>
                                    <td className="r mono nowrap">{l.cost === null ? "—" : l.cost.toFixed(2) + " ₾"}</td>
                                    <td className="muted small">{l.src ? src[l.src] : s.noPrice}</td></tr>
                                ))}</tbody>
                              </table>
                            ) : <div className="muted small">{s.noRecipe}</div>}
                          </div>
                        ))}
                      </div>
                    </td></tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
        <div className="muted small table-foot">{s.cooksNote}</div>
      </div>
    </>
  );
}

// The „MyStorage“ view.
function MyTab({ t, guard, data, save, reload }) {
  const s = t.stock.my;
  const [ov, setOv] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [only, setOnly] = useState("");
  const [open, setOpen] = useState("");
  const [importing, setImporting] = useState(false);
  const [sub, setSub] = useState(""); // "" | "history" | "unlinked"
  const [xlBusy, setXlBusy] = useState(false);
  const [part, setPart] = useState("stock"); // stock | buys | cooks
  const loadOv = useCallback(async () => {
    try { setOv(await guard(() => api("/api/stock/my"))); setErr(""); } catch (e) { setErr(e.message); }
  }, [guard]);
  useEffect(() => { loadOv(); }, [loadOv]);
  const act = async (body) => {
    try { setOv(await guard(() => api("/api/stock/my", body))); setErr(""); reload(); }
    catch (e) { setErr(s.errors[e.message] || e.message); }
  };
  const xl = async () => {
    setXlBusy(true);
    try { await exportStocktake(t, data.items, data.today); setErr(""); } catch (e) { setErr(s.errors[e.message] || e.message); }
    setXlBusy(false);
  };

  const t0 = data.my?.t0 || "";
  const today = data.today;
  const partSwitch = (
    <div className="segmented my-parts">
      {["stock", "buys", "cooks"].map((k) => <button key={k} className={part === k ? "on" : ""} onClick={() => setPart(k)}>{s.subs[k]}</button>)}
    </div>
  );
  if (part === "buys") return <>{partSwitch}<BuysView t={t} guard={guard} today={today} reload={reload} /></>;
  if (part === "cooks") return <>{partSwitch}<CooksView t={t} guard={guard} today={today} reload={reload} /></>;
  const qn = norm(q);
  const rows = data.items
    .filter((it) => !qn || norm(it.name).includes(qn) || norm(it.group).includes(qn))
    .filter((it) => !only || (only === "counted" ? it.my !== null : it.my === null))
    .sort((a, b) => ((a.my === null) - (b.my === null)) || a.name.localeCompare(b.name));
  const open1 = ov ? ov.takes.flatMap((tk) => ["s", "m"].map((side) => ({ tk, side, lines: tk.lines.filter((l) => l.side === side && !l.done) }))).filter((b) => b.lines.length) : [];

  return (
    <>
      {partSwitch}
      <div className="kpis">
        <div className="card kpi"><div className="kpi-label">{s.kpi.start}</div><div className="kpi-value">{t0 ? dmy(t0) : "—"}</div>
          <div className="muted small">{t0 ? s.kpi.startNote : s.kpi.notStarted}</div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.counted}</div><div className="kpi-value">{data.my?.tracked ?? 0} / {data.items.length}</div></div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.lastTake}</div><div className="kpi-value">{ov?.takes[0] ? dmy(ov.takes[0].day) : "—"}</div>
          {ov?.takes[0] && <div className="muted small">{s.modes[ov.takes[0].mode]}</div>}</div>
        <div className="card kpi"><div className="kpi-label">{s.kpi.unlinked}</div>
          <div className={"kpi-value" + (data.my?.unmatched ? " warn-text" : "")}>{data.my?.unmatched ?? 0}</div>
          {data.my?.unmatched > 0 && <button className="link-btn small" onClick={() => setSub(sub === "unlinked" ? "" : "unlinked")}>{s.show}</button>}</div>
      </div>

      {!t0 && <div className="card notice"><b>{s.startTitle}</b><ol className="my-steps">{s.startSteps.map((x, i) => <li key={i}>{x}</li>)}</ol></div>}
      {data.my?.error && <div className="card notice error-text small">{s.syrveError}{data.my.error}</div>}
      {data.my?.unlinkedTg > 0 && <div className="card notice warn-text">{s.unlinkedTg(data.my.unlinkedTg)}</div>}
      {err && <div className="card notice error-text">{err}</div>}

      {open1.map((b) => <MissBlock key={b.tk.id + b.side} t={t} take={b.tk} side={b.side} lines={b.lines} onAct={act} />)}

      {sub === "unlinked" && ov && (
        <div className="card table-card">
          <div className="strong my-title">{s.unlinkedTitle}</div>
          <div className="muted small my-sub">{s.unlinkedNote}</div>
          <div className="table-scroll"><table className="table mini">
            <thead><tr><th>{s.col.date}</th><th>{s.col.waybill}</th><th>{s.col.seller}</th><th>{s.col.rsName}</th><th className="r">{s.col.qty}</th></tr></thead>
            <tbody>{ov.unmatched.map((l, i) => (
              <tr key={i}><td className="nowrap mono">{stampStr(l.at)}</td><td className="mono">{l.n}</td><td>{l.seller}</td>
                <td>{l.name}{l.code && <span className="muted small"> · {l.code}</span>}</td><td className="r mono nowrap">{qtyStr(l.qty)} {l.unit}</td></tr>
            ))}</tbody>
          </table></div>
        </div>
      )}

      <div className="card table-card">
        <div className="toolbar inner">
          <input className="input grow" placeholder={t.stock.search} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={only} onChange={(e) => setOnly(e.target.value)}>
            <option value="">{t.stock.all}</option>
            <option value="counted">{s.onlyCounted}</option>
            <option value="not">{s.onlyNot}</option>
          </select>
          <button className="btn-outline" disabled={xlBusy} onClick={xl}>⬇ {s.export}</button>
          <button className="btn-dark" onClick={() => setImporting(true)}>⬆ {s.import}</button>
          <button className={"btn-outline" + (sub === "history" ? " on" : "")} onClick={() => setSub(sub === "history" ? "" : "history")}>{s.history}</button>
        </div>
        {sub === "history" && ov && <div className="my-hist-wrap"><MyHistory t={t} ov={ov} onAct={act} /></div>}
        <div className="table-scroll">
          <table className="table stock-table my-table">
            <thead><tr>
              <th>{t.stock.col.name}</th>
              <th className="r">{s.parts.base}</th><th className="r">{s.parts.in}</th><th className="r">{s.parts.buy}</th><th className="r">{s.parts.cook}</th>
              <th className="r">{s.parts.sale}</th><th className="r">{s.parts.wo}</th><th className="r">{s.parts.edit}</th><th className="r">MyStorage</th>
              <th>{s.col.exp}</th><th>{s.col.lastIn}</th>
            </tr></thead>
            <tbody>
              {rows.slice(0, MAX_STOCK_ROWS).flatMap((it) => {
                const p = it.myParts, isOpen = open === it.id, u = it.unit;
                const cell = (v, sign) => (p ? <span className="mono">{sign === "-" ? (v ? "−" + qtyStr(v) : "0") : sign === "+" ? (v ? "+" + qtyStr(v) : "0") : sign === "±" ? signed(v) : v === null ? "—" : qtyStr(v)}</span> : <span className="muted">—</span>);
                return [
                  <tr key={it.id} className={(isOpen ? "row-open" : "") + (p ? "" : " my-off")}>
                    <td>
                      <button className="name-btn strong" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? "" : it.id)}>
                        <span className="caret">{isOpen ? "▾" : "▸"}</span>{it.name}
                      </button>{it.group && <span className="tag">{it.group}</span>}
                    </td>
                    <td className="r nowrap">{cell(p?.base)}</td>
                    <td className="r nowrap">{cell(p?.in, "+")}{p?.warn > 0 && <span className="red-text" title={s.warn(p.warn)}> ⚠</span>}</td>
                    <td className="r nowrap">{cell(p?.buy, "+")}</td>
                    <td className="r nowrap">{cell(p?.cook, "±")}</td>
                    <td className="r nowrap">{cell(p?.sale, "-")}</td>
                    <td className="r nowrap">{cell(p?.wo, "-")}</td>
                    <td className="r nowrap">{cell(p?.edit, "±")}</td>
                    <td className="r mono nowrap strong">{it.my === null ? <span className="muted">—</span> : <span className={it.my < 0 ? "red-text" : ""}>{qtyStr(it.my)} {u}</span>}</td>
                    <td className={"nowrap small" + (p?.exp && p.exp <= today ? " red-text" : "")}>{p?.exp ? dmy(p.exp) : <span className="muted">—</span>}</td>
                    <td className="nowrap small">{p?.lastIn ? <>{dmy(p.lastIn.at)} <span className="muted">+{qtyStr(p.lastIn.amt)} {u}</span></> : <span className="muted">—</span>}</td>
                  </tr>,
                  isOpen && (
                    <tr key={it.id + ":my"} className="sub"><td colSpan={11}>
                      <MyItemDetail t={t} guard={guard} item={it} t0={t0} today={today} products={data.products} onSaveProds={(prods) => save({ id: it.id, prods })} />
                    </td></tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
        {!rows.length && <Empty>{t.stock.empty}</Empty>}
        {rows.length > MAX_STOCK_ROWS && <div className="muted small table-foot">{t.stock.showing(MAX_STOCK_ROWS, rows.length)}</div>}
        <div className="muted small table-foot">{s.note}</div>
      </div>
      {importing && <ImportModal t={t} guard={guard} today={today} started={!!t0} onClose={() => setImporting(false)}
        onDone={(r) => { setOv(r); setImporting(false); setSub(""); reload(); }} />}
    </>
  );
}

function StorageTab({ t, guard }) {
  const [view, setView] = useState("compare"); // compare | syrve | my
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [day, setDay] = useState(""); // "" = today (live), otherwise a past "YYYY-MM-DD" (Syrve view only)
  const [open, setOpen] = useState(""); // the item whose MyStorage movements are shown
  const seq = useRef(0); // only the latest answer may fill the table

  const load = useCallback(async (fresh) => {
    const n = ++seq.current;
    setBusy(true);
    const qs = new URLSearchParams();
    if (day) qs.set("date", day);
    if (fresh) qs.set("fresh", "1");
    try {
      const r = await guard(() => api("/api/stock" + (qs.toString() ? "?" + qs : "")));
      if (n === seq.current) { setData(r); setErr(""); }
    } catch (e) { if (n === seq.current) setErr(e.message); }
    if (n === seq.current) setBusy(false);
  }, [guard, day]);
  useEffect(() => {
    load(false);
    if (day) return; // a past day doesn't change
    // Syrve numbers change with every sale; the server reuses them for a minute
    const id = setInterval(() => { if (document.visibilityState === "visible") load(false); }, 60000);
    return () => clearInterval(id);
  }, [load, day]);

  // the server answers an edit with today's stock; on a past day that day is loaded again
  const save = async (body) => {
    try {
      const r = await guard(() => api("/api/stock", body));
      if (day) await load(false);
      else { seq.current++; setData(r); setErr(""); setBusy(false); }
    } catch (e) { setErr(t.stock.my.errors[e.message] || e.message); }
  };
  const pickView = (v) => { setView(v); setOpen(""); setFilter(""); if (v !== "syrve") setDay(""); };

  const switcher = (
    <div className="segmented view-switch">
      {["compare", "syrve", "my"].map((v) => <button key={v} className={view === v ? "on" : ""} onClick={() => pickView(v)}>{t.stock.views[v]}</button>)}
    </div>
  );
  if (!data || (view !== "syrve" && data.live === false)) {
    return <>{switcher}<div className="card">{err ? <div className="empty error-text">{t.stock.error}{err}</div> : <Empty>{t.loading}</Empty>}</div></>;
  }
  if (view === "my") return <>{switcher}<MyTab t={t} guard={guard} data={data} save={save} reload={() => load(false)} /></>;

  const live = data.live !== false;
  const today = data.today || new Date().toISOString().slice(0, 10);
  const yesterday = shiftDay(today, -1);
  const pickDay = (v) => setDay(!v || v >= today ? "" : v);
  const compare = view === "compare";
  const started = !!data.my?.t0;
  const same = (it) => (it.my === null ? null : isZero(it.my - it.syrveAll));
  const f = !live && (filter === "low" || filter === "min") ? "" : filter;

  const qn = norm(q);
  const rows = data.items
    .filter((it) => !qn || norm(it.name).includes(qn) || norm(it.group).includes(qn) || norm(it.link?.name).includes(qn))
    .filter((it) => !f || (f === "low" ? isLow(it) : f === "min" ? it.min !== null : f === "diff" ? same(it) === false : f === "same" ? same(it) === true : it.prio === f))
    .sort((a, b) => (isLow(b) - isLow(a)) || ((PRIO_RANK[a.prio] ?? 3) - (PRIO_RANK[b.prio] ?? 3)) || a.name.localeCompare(b.name));
  const lowCount = data.items.filter(isLow).length;
  const sameCount = data.items.filter((it) => same(it) === true).length, diffCount = data.items.filter((it) => same(it) === false).length;
  const inv = data.inventory;
  const cols = compare ? 8 : 4;

  return (
    <>
      {switcher}
      {!compare && (
        <div className="toolbar stock-days">
          <div className="segmented">
            <button className={!day ? "on" : ""} onClick={() => setDay("")}>{t.stock.today}</button>
            <button className={day === yesterday ? "on" : ""} onClick={() => setDay(yesterday)}>{t.stock.yesterday}</button>
          </div>
          <input type="date" className="input" title={t.stock.date} aria-label={t.stock.date} max={today}
            value={day || today} onChange={(e) => pickDay(e.target.value)} />
          {busy && <span className="muted small">{t.loading}</span>}
        </div>
      )}

      <div className="kpis">
        <div className="card kpi"><div className="kpi-label">{t.stock.kpi.products}</div><div className="kpi-value">{data.items.length}</div></div>
        {compare && <div className="card kpi"><div className="kpi-label">{t.stock.kpi.low}</div><div className={"kpi-value" + (lowCount ? " red-text" : "")}>{lowCount}</div></div>}
        {compare && <div className="card kpi"><div className="kpi-label">{t.stock.kpi.match}</div>
          <div className="kpi-value">{started ? <><span className="s-ok">✓ {sameCount}</span> · <span className={diffCount ? "red-text" : ""}>✗ {diffCount}</span></> : "—"}</div>
          <div className="muted small">{started ? t.stock.kpi.since(dmy(data.my.t0)) : t.stock.my.kpi.notStarted}</div></div>}
        {!compare && <div className="card kpi">
          <div className="kpi-label">{t.stock.kpi.lastInv}</div>
          <div className="kpi-value">{inv ? fmtDate(inv.date, true).slice(0, 10) : "—"}</div>
          <div className="muted small">{inv ? t.stock.invDoc(inv.num, inv.count) : t.stock.noInv}</div>
        </div>}
        {live
          ? <div className="card kpi"><div className="kpi-label">{t.stock.kpi.asOf}</div><div className="kpi-value">{fmtDate(data.asOf).slice(6)}</div></div>
          : <div className="card kpi"><div className="kpi-label">{t.stock.kpi.endOfDay}</div><div className="kpi-value">{fmtDate(data.day + "T00:00", true).slice(0, 10)}</div></div>}
      </div>

      {!live && <div className="card notice muted small">{t.stock.pastNote}</div>}
      {compare && !started && <div className="card notice">{t.stock.notStarted} <button className="link-btn" onClick={() => pickView("my")}>MyStorage →</button></div>}
      {err && <div className="card notice error-text">{t.stock.error}{err}</div>}
      {compare && data.alarmProblem === "no_group" && <div className="card notice">{t.stock.noGroup}</div>}
      {!compare && data.inventoryError && <div className="card notice muted small">{t.stock.invError}{data.inventoryError}</div>}
      {compare && data.my?.error && <div className="card notice error-text small">{t.stock.my.syrveError}{data.my.error}</div>}

      <div className="card table-card">
        <div className="toolbar inner">
          <input className="input grow" placeholder={t.stock.search} value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" value={f} onChange={(e) => setFilter(e.target.value)}>
            <option value="">{t.stock.all}</option>
            {compare && started && <option value="diff">{t.stock.onlyDiff}</option>}
            {compare && started && <option value="same">{t.stock.onlySame}</option>}
            {compare && <option value="low">{t.stock.low}</option>}
            {compare && <option value="min">{t.stock.withMin}</option>}
            {PRIORITIES.map((p) => <option key={p} value={p}>{t.stock.prioNames[p]}</option>)}
          </select>
          {!compare && data.stores.length > 1 && (
            <select className="input" value={data.store} onChange={(e) => save({ store: e.target.value })}>
              <option value="">{t.stock.allStores}</option>
              {data.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          <button className="btn-outline" disabled={busy} onClick={() => load(true)}>{t.stock.refresh}</button>
        </div>
        <div className="table-scroll">
          <table className={"table stock-table" + (compare ? "" : " past")}>
            <thead>
              <tr>
                <th>{t.stock.col.prio}</th><th>{t.stock.col.name}</th>
                <th className="r">{t.stock.col.syrve}</th>
                {compare && <th className="r" title={t.stock.myHint}>MyStorage</th>}
                {compare && <th className="r" title={t.stock.diffHint}>{t.stock.col.diff}</th>}
                {compare && <th title={t.stock.sameHint}>{t.stock.col.same}</th>}
                {compare && <th className="r" title={t.stock.minHint}>{t.stock.col.min}</th>}
                {!compare && <th className="r">{t.stock.col.inv}</th>}
                {compare && <th>{t.stock.col.status}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, MAX_STOCK_ROWS).flatMap((it) => {
                const low = compare && isLow(it);
                const isOpen = compare && open === it.id;
                const sm = same(it);
                return [
                  <tr key={it.id} className={(low ? "row-low" : "") + (isOpen ? " row-open" : "")}>
                    <td><PrioPicker t={t} value={it.prio} readOnly={!compare} onChange={(prio) => save({ id: it.id, prio })} /></td>
                    <td>
                      {compare
                        ? <button className="name-btn strong" aria-expanded={isOpen} title={t.stock.my.open} onClick={() => setOpen(isOpen ? "" : it.id)}>
                            <span className="caret">{isOpen ? "▾" : "▸"}</span>{it.name}
                          </button>
                        : <span className="strong">{it.name}</span>}
                      {it.group && <span className="tag">{it.group}</span>}
                      {compare && <StockLink t={t} item={it} products={data.products} onSave={(link) => save({ id: it.id, link })} />}
                    </td>
                    <td className={"r mono nowrap" + (compare ? " muted" : "")}>{qtyStr(compare ? it.syrveAll : it.syrve)} {it.unit}</td>
                    {compare && <td className="r nowrap">
                      {started
                        ? <><NumInput value={it.my} placeholder="—" title={t.stock.myHint} onSave={(my) => save({ id: it.id, my })} /><span className="unit-label">{it.unit}</span></>
                        : <span className="muted">—</span>}
                    </td>}
                    {compare && <td className="r mono nowrap">{sm === null ? <span className="muted">—</span> : <span className={sm ? "s-ok" : "red-text"}>{signed(it.my - it.syrveAll)}</span>}</td>}
                    {compare && <td className="nowrap">{sm === null ? <span className="muted">—</span> : sm ? <span className="pill same-yes">✓ {t.stock.sameYes}</span> : <span className="pill same-no">✗ {t.stock.sameNo}</span>}</td>}
                    {compare && <td className="r nowrap">
                      <NumInput value={it.min} placeholder="—" title={t.stock.minHint} onSave={(min) => save({ id: it.id, min })} />
                      <span className="unit-label">{it.unit}</span>
                    </td>}
                    {!compare && <td className="r mono nowrap">{it.inv === null ? <span className="muted">—</span> : <span className={it.inv < 0 ? "red-text" : ""}>{it.inv > 0 ? "+" : ""}{qtyStr(it.inv)}</span>}</td>}
                    {compare && <td className="nowrap">
                      {it.alarm ? <span className={"pill alarm-" + it.alarm}>{t.stock.alarm[it.alarm]}</span>
                        : low ? <span className="pill alarm-low">{t.stock.alarm.low}</span> : null}
                    </td>}
                  </tr>,
                  isOpen && (
                    <tr key={it.id + ":my"} className="sub">
                      <td colSpan={cols}>
                        <MyItemDetail t={t} guard={guard} item={it} t0={data.my?.t0 || ""} today={today} products={data.products} onSaveProds={(prods) => save({ id: it.id, prods })} />
                      </td>
                    </tr>
                  ),
                ];
              })}
            </tbody>
          </table>
        </div>
        {!rows.length && <Empty>{t.stock.empty}</Empty>}
        {rows.length > MAX_STOCK_ROWS && <div className="muted small table-foot">{t.stock.showing(MAX_STOCK_ROWS, rows.length)}</div>}
      </div>
    </>
  );
}

// ── Product form ─────────────────────────────────────────────────────────────

function ProductModal({ t, lang, draft, products, onSave, onDelete, onClose }) {
  const [p, setP] = useState(draft);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const isNew = !draft.id;
  const set = (k) => (e) => setP((v) => ({ ...v, [k]: e.target.value }));
  const cats = [...new Set([...CATEGORIES, ...products.map((x) => x.category).filter(Boolean)])];
  const sups = [...new Set(products.filter((x) => x.type === p.type).map((x) => x.supplier).filter(Boolean))].sort();

  // picking a known supplier fills in their contact
  const pickSupplier = (e) => {
    const name = e.target.value;
    const known = products.find((x) => x.supplier === name && (x.phone || x.contactName));
    setP((v) => ({
      ...v,
      supplier: name,
      contactName: v.contactName || known?.contactName || "",
      phone: v.phone || known?.phone || "",
    }));
  };

  const save = async () => {
    if (!String(p.name || "").trim()) { setErr(t.nameRequired); return; }
    setBusy(true); setErr("");
    try { await onSave({ ...p, basePrice: num(String(p.basePrice).replace(",", ".")), netSize: num(String(p.netSize ?? "").replace(",", ".")) }); }
    catch { setErr(t.saveFailed); setBusy(false); }
  };
  const remove = async () => {
    if (!confirm(t.deleteConfirm(p.name))) return;
    setBusy(true);
    try { await onDelete(p); } catch { setErr(t.saveFailed); setBusy(false); }
  };

  const field = (k, label, props = {}) => (
    <label className="field">
      <span className="field-label">{label}</span>
      <input className="input" value={p[k] ?? ""} onChange={set(k)} {...props} />
    </label>
  );

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card modal">
        <div className="modal-head">
          <div className="strong big">{isNew ? t.newProduct : t.editProduct}</div>
          <button className="x-plain" onClick={onClose}>×</button>
        </div>
        <div className="segmented">
          {["distributor", "bazaar"].map((ty) => (
            <button key={ty} className={p.type === ty ? "on" : ""} onClick={() => setP((v) => ({ ...v, type: ty }))}>
              {ty === "bazaar" ? t.typeBazaar : t.typeDistributor}
            </button>
          ))}
        </div>
        <div className="form-grid">
          <label className="field">
            <span className="field-label">{t.f.category}</span>
            <input className="input" list="cat-list" value={p.category ?? ""} onChange={set("category")} />
            <datalist id="cat-list">{cats.map((c) => <option key={c} value={c}>{lang === "en" && CAT_EN[c] ? CAT_EN[c] : ""}</option>)}</datalist>
          </label>
          {field("name", t.f.name + " *", { autoFocus: isNew })}
          {field("code", t.f.code)}
          {field("nameRs", t.f.nameRs)}
          <label className="field">
            <span className="field-label">{t.f.supplier}</span>
            <input className="input" list="sup-list" value={p.supplier ?? ""} onChange={pickSupplier} />
            <datalist id="sup-list">{sups.map((s) => <option key={s} value={s} />)}</datalist>
          </label>
          {field("contactName", t.f.contactName)}
          {field("phone", t.f.phone, { type: "tel", placeholder: "5XX XX XX XX" })}
          {field("unit", t.f.size, { placeholder: "1 კგ" })}
          <label className="field">
            <span className="field-label">{t.f.netSize}</span>
            <div className="row">
              <input className="input" inputMode="decimal" placeholder="1.5" value={p.netSize === 0 ? "" : p.netSize ?? ""} onChange={set("netSize")} />
              <select className="input" style={{ width: 80 }} value={p.netUnit || NET_UNITS[0]} onChange={set("netUnit")}>
                {NET_UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </label>
          {field("basePrice", t.f.price, { inputMode: "decimal" })}
          {field("altSupplier", t.f.altSupplier)}
          <label className="field span2">
            <span className="field-label">{t.f.comment}</span>
            <input className="input" value={p.comment ?? ""} onChange={set("comment")} />
          </label>
        </div>
        {err && <div className="error-text">{err}</div>}
        <div className="modal-actions">
          {!isNew && <button className="btn-danger-outline" disabled={busy} onClick={remove}>{t.delete}</button>}
          <div className="grow" />
          <button className="btn-outline" onClick={onClose}>{t.cancel}</button>
          <button className="btn-dark" disabled={busy} onClick={save}>{busy ? "…" : t.save}</button>
        </div>
      </div>
    </div>
  );
}

// ── Settings ─────────────────────────────────────────────────────────────────

function SettingsModal({ t, lang, setLang, settings, saveSettings, onLogout, onClose }) {
  const [phone, setPhone] = useState(settings.accountantPhone || "");
  const [state, setState] = useState("");
  const [status, setStatus] = useState(null);
  useEffect(() => { api("/api/status").then(setStatus).catch(() => setStatus({})); }, []);
  const save = async () => {
    setState("saving");
    try { await saveSettings({ accountantPhone: phone }); setState("saved"); } catch { setState("error"); }
  };
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card modal">
        <div className="modal-head">
          <div className="strong big">⚙ {t.settings}</div>
          <button className="x-plain" onClick={onClose}>×</button>
        </div>

        <div className="section-title">{t.accountant}</div>
        <label className="field-label">{t.accountantPhone}</label>
        <div className="row">
          <input className="input grow" type="tel" placeholder="5XX XX XX XX" value={phone} onChange={(e) => { setPhone(e.target.value); setState(""); }} />
          <button className="btn-dark" onClick={save} disabled={state === "saving"}>{t.save}</button>
        </div>
        {state === "saved" && <div className="ok-text">{t.saved}</div>}
        {state === "error" && <div className="error-text">{t.saveFailed}</div>}
        <div className="small muted hint">{t.accountantHint}</div>

        <div className="section-title">{t.language}</div>
        <div className="segmented">
          <button className={lang === "ka" ? "on" : ""} onClick={() => setLang("ka")}>ქართული</button>
          <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
        </div>

        <div className="section-title">{t.systemStatus}</div>
        {!status ? <div className="small muted">{t.loading}</div> : (
          <div className="status-list">
            {Object.entries(t.statusLabels).map(([k, label]) => (
              <div key={k} className="status-row">
                <span>{label}</span>
                <span className={status[k] ? "ok-text" : "error-text"}>{status[k] ? "✓" : "✗"}</span>
              </div>
            ))}
          </div>
        )}

        <div className="section-title">{t.botHelp}</div>
        <ul className="help-list small">{t.botHelpText.map((x, i) => <li key={i}>{x}</li>)}</ul>

        <div className="modal-actions">
          <button className="btn-danger-outline" onClick={onLogout}>{t.logout}</button>
          <div className="grow" />
          <button className="btn-outline" onClick={onClose}>{t.close}</button>
        </div>
      </div>
    </div>
  );
}

// ── App ──────────────────────────────────────────────────────────────────────

function App() {
  const [lang, setLangState] = useState(readLang);
  const t = T[lang];
  const setLang = (l) => { setLangState(l); try { localStorage.setItem("pc_lang", l); } catch {} };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const [session, setSession] = useState({ loading: true, authed: false, passwordSet: true });
  const [tab, setTab] = useState(tabFromHash);
  const [products, setProducts] = useState([]);
  const [order, setOrder] = useState({ items: [] });
  const [log, setLog] = useState([]);
  const [settings, setSettings] = useState({ accountantPhone: "" });
  const [sync, setSync] = useState("ok");
  const [loaded, setLoaded] = useState(false);
  const [modal, setModal] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  const checkSession = useCallback(async () => {
    try {
      const s = await api("/api/session");
      setSession({ loading: false, authed: !!s.authed, passwordSet: !!s.passwordSet });
    } catch {
      setSession({ loading: false, authed: false, passwordSet: true });
    }
  }, []);
  useEffect(() => { checkSession(); }, [checkSession]);

  // Any request that comes back 401 sends us to the login screen.
  const guard = useCallback(async (fn) => {
    setSync("saving");
    try {
      const r = await fn();
      setSync("ok");
      return r;
    } catch (err) {
      if (err.status === 401) setSession((s) => ({ ...s, authed: false }));
      setSync("error");
      throw err;
    }
  }, []);

  // the tasks list on the right edge (public/tasks-side.js), the same one as in the Dashboard
  useEffect(() => { if (window.TasksSide) window.TasksSide.show(session.authed, { lang }); }, [session.authed, lang]);

  const loadAll = useCallback(async () => {
    const [p, o, l, s] = await guard(() => Promise.all([
      api("/api/base-prices"), api("/api/order"), api("/api/log"), api("/api/settings"),
    ]));
    setProducts(p.items || []);
    setOrder(o.order || { items: [] });
    setLog(l.items || []);
    setSettings(s.settings || {});
    setLoaded(true);
  }, [guard]);

  const refresh = useCallback(async () => {
    try {
      const [o, l] = await Promise.all([api("/api/order"), api("/api/log")]);
      setOrder(o.order || { items: [] });
      setLog(l.items || []);
      setSync("ok");
    } catch (err) {
      if (err.status === 401) setSession((s) => ({ ...s, authed: false }));
      else setSync("error");
    }
  }, []);

  useEffect(() => {
    if (!session.authed) return;
    loadAll().catch(() => {});
    // keep Orders / Mistakes / History fresh (the bot changes them from Telegram)
    const id = setInterval(() => { if (document.visibilityState === "visible") refresh(); }, 20000);
    const onVis = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, [session.authed, loadAll, refresh]);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (id) => {
    setTab(id);
    history.replaceState(null, "", "#" + id);
    window.scrollTo(0, 0);
    if (id === "orders" || id === "mistakes" || id === "history") refresh();
  };

  // ── data changes ──
  const saveProducts = async (list) => {
    const r = await guard(() => api("/api/base-prices", { items: list }));
    setProducts(r.items || []);
  };
  const saveProduct = async (p) => {
    let list;
    if (p.id) list = products.map((x) => (x.id === p.id ? p : x));
    else list = [...products, { ...p, id: products.reduce((m, x) => Math.max(m, x.id), 0) + 1 }];
    await saveProducts(list);
    setModal(null);
  };
  const deleteProduct = async (p) => {
    await saveProducts(products.filter((x) => x.id !== p.id));
    setModal(null);
  };
  const orderOps = async (ops) => {
    try {
      const r = await guard(() => api("/api/order", { ops }));
      setOrder(r.order);
      if (ops.some((o) => o.op === "received")) refresh();
    } catch {}
  };
  const logAction = async (token, action) => {
    try {
      const r = await guard(() => api("/api/log/action", { token, action }));
      setLog((l) => l.map((x) => (x.token === token ? r.item : x)));
    } catch {}
  };
  const saveSettings = async (s) => {
    const r = await guard(() => api("/api/settings", { settings: s }));
    setSettings(r.settings);
  };
  const logout = async () => {
    try { await api("/api/logout", {}); } catch {}
    setShowSettings(false);
    setSession((s) => ({ ...s, authed: false }));
  };

  const newProduct = (type) => setModal({
    type, category: "", name: "", nameRs: "", code: "", supplier: "", contactName: "", phone: "",
    unit: "", basePrice: "", altSupplier: "", comment: "",
  });

  if (session.loading) return <div className="login-wrap"><div className="muted">{t.loading}</div></div>;
  if (!session.authed) {
    return <Login t={t} lang={lang} setLang={setLang} passwordSet={session.passwordSet}
      onDone={() => setSession({ loading: false, authed: true, passwordSet: true })} />;
  }

  const openMistakes = log.filter((r) => r.status === "rejected").length;
  const badges = { orders: order.items.length, mistakes: openMistakes };

  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <a className="btn-ghost small" href="/">← {t.navMain}</a>
          <a className="btn-ghost small" href="/dashboard/">{t.navDashboard}</a>
          <div className="brand">🫓 Focacceria <span className="muted">— {t.appSub}</span></div>
        </div>
        <div className="topbar-right">
          <span className={"sync sync-" + sync}>{t.sync[sync]}</span>
          <button className="btn-ghost small" onClick={() => setLang(lang === "ka" ? "en" : "ka")}>{lang === "ka" ? "EN" : "ქა"}</button>
          <button className="btn-ghost small" onClick={() => setShowSettings(true)} title={t.settings}>⚙</button>
        </div>
      </header>

      <main className="main">
        <nav className="tabs">
          {TABS.map((id) => (
            <button key={id} className={"tab" + (tab === id ? " on" : "")} onClick={() => go(id)}>
              {t.tabs[id]}
              {badges[id] > 0 && <span className="badge">{badges[id]}</span>}
            </button>
          ))}
        </nav>

        {!loaded ? <div className="card"><Empty>{t.loading}</Empty></div> : (
          <>
            {tab === "products" && <ProductsTab t={t} lang={lang} products={products} onEdit={(p) => setModal({ ...p })} onAdd={newProduct} />}
            {tab === "semi" && <SemiTab t={t} guard={guard} />}
            {tab === "distributors" && <DistributorsTab t={t} products={products} />}
            {tab === "bazaar" && <BazaarTab t={t} lang={lang} products={products} onEdit={(p) => setModal({ ...p })} onAdd={newProduct} />}
            {tab === "orders" && <OrdersTab t={t} lang={lang} products={products} order={order} orderOps={orderOps} />}
            {tab === "storage" && <StorageTab t={t} guard={guard} />}
            {tab === "report" && <ReportTab t={t} guard={guard} />}
            {tab === "mistakes" && <MistakesTab t={t} log={log} logAction={logAction} refresh={refresh} />}
            {tab === "debts" && <DebtsTab t={t} />}
            {tab === "history" && <HistoryTab t={t} log={log} logAction={logAction} refresh={refresh} />}
          </>
        )}
      </main>

      {modal && <ProductModal t={t} lang={lang} draft={modal} products={products} onSave={saveProduct} onDelete={deleteProduct} onClose={() => setModal(null)} />}
      {showSettings && <SettingsModal t={t} lang={lang} setLang={setLang} settings={settings} saveSettings={saveSettings} onLogout={logout} onClose={() => setShowSettings(false)} />}
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
