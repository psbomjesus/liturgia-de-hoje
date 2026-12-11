let currentDate = new Date();
currentDate.setHours(12, 0, 0, 0);

const weekdays = [
  "DOMINGO",
  "SEGUNDA-FEIRA",
  "TERÇA-FEIRA",
  "QUARTA-FEIRA",
  "QUINTA-FEIRA",
  "SEXTA-FEIRA",
  "SÁBADO"
];


/* =========================
   FUNÇÕES DE DATA
========================= */

function isoDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}


function formatDateBR(date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}


function cloneDate(date) {
  const copy = new Date(date);
  copy.setHours(12, 0, 0, 0);
  return copy;
}


/*
  Converte 2026-12-15
  em uma data local.

  Fazemos assim para evitar que
  o navegador mude o dia por
  causa do fuso horário.
*/

function dateFromISO(value) {

  if (!value) {
    return null;
  }

  const parts =
    value.split("-");

  if (parts.length !== 3) {
    return null;
  }

  const year =
    Number(parts[0]);

  const month =
    Number(parts[1]);

  const day =
    Number(parts[2]);


  const date =
    new Date(
      year,
      month - 1,
      day,
      12,
      0,
      0,
      0
    );


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }


  return date;
}



/* =========================
   ELEMENTOS DA TELA
========================= */

function getElements() {

  return {

    weekday:
      document.getElementById(
        "weekday"
      ),

    date:
      document.getElementById(
        "date"
      ),

    celebration:
      document.getElementById(
        "celebration"
      ),

    meta:
      document.getElementById(
        "meta"
      ),

    datePicker:
      document.getElementById(
        "datePicker"
      ),

    liturgiaCard:
      document.getElementById(
        "liturgia"
      ),

    prayerStatus:
      document.getElementById(
        "prayerStatus"
      ),

    pdfArea:
      document.getElementById(
        "pdfArea"
      ),

    prevBtn:
      document.getElementById(
        "prevBtn"
      ),

    nextBtn:
      document.getElementById(
        "nextBtn"
      ),

    todayBtn:
      document.getElementById(
        "todayBtn"
      )
  };
}



/* =========================
   COR LITÚRGICA
========================= */

function liturgicalColor(colorName) {

  const color =
    String(colorName || "")
      .trim()
      .toLowerCase();


  if (color === "verde") {

    return {
      background: "#5d8f67",
      border: "#5d8f67"
    };

  }


  if (color === "branco") {

    return {
      background: "#ffffff",
      border: "#b9b3ab"
    };

  }


  if (
    color === "roxo" ||
    color === "violeta"
  ) {

    return {
      background: "#76508d",
      border: "#76508d"
    };

  }


  if (color === "vermelho") {

    return {
      background: "#b94a48",
      border: "#b94a48"
    };

  }


  if (color === "rosa") {

    return {
      background: "#c98b9e",
      border: "#c98b9e"
    };

  }


  return {
    background: "#8a8279",
    border: "#8a8279"
  };
}



/* =========================
   CABEÇALHO AUTOMÁTICO
========================= */

async function renderHeader(date) {

  const els =
    getElements();

  const iso =
    isoDate(date);


  /*
    Mantém o calendário sincronizado
    com o dia que está sendo exibido.
  */

  if (els.datePicker) {

    els.datePicker.value =
      iso;

  }


  if (els.weekday) {

    els.weekday.textContent =
      weekdays[
        date.getDay()
      ];

  }


  if (els.date) {

    els.date.textContent =
      formatDateBR(date);

  }


  if (els.celebration) {

    els.celebration.textContent =
      "Carregando celebração...";

  }


  if (els.meta) {

    els.meta.textContent =
      "Carregando dados litúrgicos...";

  }


  try {

    const response =
      await fetch(
        "/api/day?date=" +
        encodeURIComponent(iso),
        {
          cache: "no-store"
        }
      );


    if (!response.ok) {

      throw new Error(
        "Não foi possível carregar os dados litúrgicos."
      );

    }


    const data =
      await response.json();


    if (els.celebration) {

      els.celebration.textContent =
        data.celebration ||
        "Liturgia do dia";

    }


    const metaParts =
      [];


    if (data.rank) {

      metaParts.push(
        data.rank
      );

    }


    if (data.color) {

      metaParts.push(
        data.color
      );

    }


    if (data.cycle) {

      metaParts.push(
        "Ano " +
        data.cycle
      );

    }


    if (els.meta) {

      els.meta.innerHTML =
        "";


      /*
        BOLINHA DA COR LITÚRGICA
      */

      if (data.color) {

        const dot =
          document.createElement(
            "span"
          );


        const colors =
          liturgicalColor(
            data.color
          );


        dot.style.display =
          "inline-block";

        dot.style.width =
          "17px";

        dot.style.height =
          "17px";

        dot.style.borderRadius =
          "50%";

        dot.style.background =
          colors.background;

        dot.style.border =
          "1.5px solid " +
          colors.border;

        dot.style.marginRight =
          "8px";

        dot.style.verticalAlign =
          "-2px";

        dot.style.boxSizing =
          "border-box";


        els.meta.appendChild(
          dot
        );


        /*
          A mesma cor é usada
          na linha fina dos cards.
        */

        document.documentElement
          .style
          .setProperty(
            "--liturgical-color",
            colors.background
          );

      }


      /*
        TEXTO AO LADO DA BOLINHA
      */

      const text =
        document.createElement(
          "span"
        );


      text.textContent =
        metaParts.length
          ? metaParts.join(" · ")
          : (
              data.season ||
              "Calendário litúrgico"
            );


      els.meta.appendChild(
        text
      );

    }

  }

  catch (error) {

    console.error(
      "Erro ao carregar cabeçalho:",
      error
    );


    if (els.celebration) {

      els.celebration.textContent =
        "Liturgia do dia";

    }


    if (els.meta) {

      els.meta.textContent =
        "Dados litúrgicos indisponíveis";

    }

  }

}



/* =========================
   LITURGIA
========================= */

function renderLiturgia(date) {

  const els =
    getElements();


  if (!els.liturgiaCard) {
    return;
  }


  const iso =
    isoDate(date);


  const old =
    document.getElementById(
      "liturgiaLive"
    );


  if (old) {

    old.remove();

  }


  const wrapper =
    document.createElement(
      "div"
    );


  wrapper.id =
    "liturgiaLive";


  const info =
    document.createElement(
      "p"
    );


  info.style.color =
    "#746d64";

  info.style.lineHeight =
    "1.55";


  info.textContent =
    "Liturgia do dia com textos litúrgicos brasileiros.";


  wrapper.appendChild(
    info
  );


  const iframe =
    document.createElement(
      "iframe"
    );


  iframe.src =
    "/api/liturgia?date=" +
    encodeURIComponent(iso);


  iframe.title =
    "Liturgia do dia";


  iframe.loading =
    "eager";


  iframe.style.width =
    "100%";


  iframe.style.height =
    "1000px";


  iframe.style.border =
    "1px solid #e9e0d5";


  iframe.style.borderRadius =
    "12px";


  iframe.style.background =
    "#ffffff";


  wrapper.appendChild(
    iframe
  );


  const placeholders =
    els.liturgiaCard
      .querySelectorAll(
        ".placeholder"
      );


  placeholders.forEach(
    element => {

      element.remove();

    }
  );


  els.liturgiaCard.appendChild(
    wrapper
  );

}



/* =========================
   ORAÇÃO DOS FIÉIS
========================= */

function renderPrayer(date) {
  const els = getElements();
  if (!els.pdfArea) return;
  const iso = isoDate(date);
  els.pdfArea.innerHTML = "";
  const day = date.getDate();
  const christmas = date.getMonth() === 11 && (day === 24 || day === 25);
  if (els.prayerStatus) {
    els.prayerStatus.innerHTML = "<strong>Oração dos Fiéis do dia</strong><br>" +
      (christmas ? "Selecione a Missa para visualizar as Preces correspondentes." : "Formulário correspondente à celebração litúrgica desta data.");
  }
  const iframe = document.createElement("iframe");
  iframe.title = "Oração dos Fiéis";
  iframe.loading = "eager";
  Object.assign(iframe.style, {width:"100%", minHeight:"760px", border:"1px solid #e9e0d5", borderRadius:"12px", background:"#ffffff"});
  const fallback = document.createElement("p");
  Object.assign(fallback.style, {fontSize:"13px", color:"#746d64", lineHeight:"1.5"});
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "toque aqui para abrir a oração deste dia";
  fallback.append("Se o visualizador não carregar, ", link, ".");
  function load(mass) {
    const url = "/api/prayer?date=" + encodeURIComponent(iso) + (mass ? "&mass=" + encodeURIComponent(mass) : "") + "&v=" + Date.now();
    iframe.src = url;
    link.href = url;
  }
  if (christmas) {
    const label = document.createElement("label");
    label.textContent = "Selecione a Missa";
    label.htmlFor = "christmasMass";
    label.style.display = "block";
    const select = document.createElement("select");
    select.id = "christmasMass";
    Object.assign(select.style, {display:"block", width:"100%", boxSizing:"border-box", padding:"12px", margin:"8px 0 16px", border:"1px solid #e9e0d5", borderRadius:"12px", font:"inherit", background:"#fff", color:"#403a34"});
    const options = day === 24 ? [["manha","Missa da manhã – Advento"],["vigilia","Missa da Vigília do Natal"],["noite","Missa da Noite – Natal"]] : [["noite","Missa da Noite"],["aurora","Missa da Aurora"],["dia","Missa do Dia"]];
    for (const [value, text] of options) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      select.appendChild(option);
    }
    select.value = day === 24 ? "manha" : "dia";
    select.addEventListener("change", () => load(select.value));
    els.pdfArea.append(label, select);
    load(select.value);
  } else {
    load("");
  }
  els.pdfArea.append(iframe, fallback);
}


/* =========================
   RENDERIZAÇÃO PRINCIPAL
========================= */

function render() {

  renderHeader(
    currentDate
  );

  renderLiturgia(
    currentDate
  );

  renderPrayer(
    currentDate
  );

}



/* =========================
   NAVEGAÇÃO
========================= */

function previousDay() {

  currentDate.setDate(
    currentDate.getDate() - 1
  );


  render();

}


function nextDay() {

  currentDate.setDate(
    currentDate.getDate() + 1
  );


  render();

}


function goToday() {

  currentDate =
    new Date();


  currentDate.setHours(
    12,
    0,
    0,
    0
  );


  render();

}



/* =========================
   ESCOLHER DATA NO CALENDÁRIO
========================= */

function chooseDate(event) {

  const value =
    event.target.value;


  const selectedDate =
    dateFromISO(
      value
    );


  if (!selectedDate) {
    return;
  }


  currentDate =
    selectedDate;


  /*
    Carrega imediatamente
    cabeçalho, Liturgia e Preces
    da data escolhida.
  */

  render();

}



/* =========================
   PRÉ-CARREGAMENTO
   HOJE + 6 DIAS
========================= */

function preloadNextSevenDays() {

  const today =
    new Date();


  today.setHours(
    12,
    0,
    0,
    0
  );


  for (
    let i = 0;
    i < 7;
    i++
  ) {

    const date =
      cloneDate(
        today
      );


    date.setDate(
      today.getDate() + i
    );


    const iso =
      isoDate(date);


    fetch(
      "/api/day?date=" +
      encodeURIComponent(iso),
      {
        method: "GET",
        cache: "no-store"
      }
    ).catch(
      () => {}
    );


    fetch(
      "/api/liturgia?date=" +
      encodeURIComponent(iso),
      {
        method: "GET",
        cache: "force-cache"
      }
    ).catch(
      () => {}
    );

  }

}



/* =========================
   BOTÕES
========================= */

const els =
  getElements();


if (els.prevBtn) {

  els.prevBtn.addEventListener(
    "click",
    previousDay
  );

}


if (els.nextBtn) {

  els.nextBtn.addEventListener(
    "click",
    nextDay
  );

}


if (els.todayBtn) {

  els.todayBtn.addEventListener(
    "click",
    goToday
  );

}


/*
  NOVO:
  quando uma data é escolhida
  no calendário.
*/

if (els.datePicker) {

  els.datePicker.addEventListener(
    "change",
    chooseDate
  );

}



/* =========================
   INÍCIO DO APP
========================= */

render();


setTimeout(
  () => {

    preloadNextSevenDays();

  },
  1000
);
