const qrcode = require("qrcode-terminal");
const moment = require("moment");
const { Client, LocalAuth } = require("whatsapp-web.js");
const consulta = require("../DB/DBConection");
const ConsultarSMS = require("./ConsultarSMS");
const socketIo = require("socket.io");
const { MessageMedia } = require("whatsapp-web.js");

//variable para validar que estoy en liena

let isConectado = false;
let io; // Variable para guardar la instancia de socket.io

//Si existe el archivo De Session
//crea el cliente
const client = new Client({
  authStrategy: new LocalAuth({}),
    webVersionCache: {
    type: "remote",
    remotePath:
      "https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html",
  },
});

client.on("authenticated", (session) => {
  console.log("session :>> ", session);
});

client.on("qr", (qr) => {
  // qrcode.generate(qr, { small: true });
  if (io) {
    io.emit("qrCode", qr);
  }
});

client.on("ready", async () => {
  io.emit("isInline");
  console.log("Client is ready!");
  EjecutarEnvio();
});

client.on("message", (message) => {
  console.log(message.body);
});

client.on("disconnected", () => {
  console.log("Se Encuentra Desconectado");
});

client.on("change_state", (state) => {
  console.log("Cambio De Estado", state);
});

const enviarMensaje = async () => {
  const { mensaje } = await ConsultarSMS();
  let idProcesados;

  const state = await client.getState();
  if ((state === "CONNECTED") & (mensaje.length > 0)) {
    for (ms of mensaje) {
      try {
        const number = process.env.prefijo + ms.phone + "@c.us";
        console.log("number :>> ", number);
        const number_details = await client.getNumberId(number);
        if (number_details) {
          const media = MessageMedia.fromFilePath(
            "C:/Users/PISCO SOPORTE/Pictures/IMAGENENVIOWHATSAPP.jpg"
          );
        //  await client.sendMessage(number, media);

          console.log("number_details :>> ", number_details);
          texto =
            " 👋 ¡Hola, Sr. Funerario!\n" +
            "No pagues por la integración de la facturación electrónica. Con tu ERP PISCO, ¡es GRATIS!\n" +
            "🎉 Sí, gratis. No tienes que pagar nada adicional, solo por los folios que consumes. Estos \n" +
            "son beneficios incluidos en tu contrato de mantenimiento.🚀" 
          // ms.message
          //const message = await client.sendMessage(number, texto);
          const message = await client.sendMessage(number, media, {
            caption: texto
          });

          const numeroAleatorio =
            Math.floor(Math.random() * (5000 - 3000 + 1)) + 5000;
          await timeout(numeroAleatorio);
          if (!idProcesados) {
            idProcesados = ms.id;
          } else {
            idProcesados = idProcesados + "," + ms.id;
          }
          console.log("Enviado Con Exito :>> ");
        } else {
          console.log("No Es Numero De Whatsapp :>> ");
          await consulta(
            `update tblmensajes m set m.procesado = 1, m.estado = 'No Es Numero De Whatsapp', m.horaenvio = '${moment().format(
              "YYYY-MM-DD"
            )}'  where m.idmensaje in (` +
              ms.id +
              ")",
            []
          );
          // if (!idProcesados) {
          //   idProcesados = ms.id;
          // } else {
          //   idProcesados = idProcesados + "," + ms.id;
          // }
        }
      } catch (error) {
        console.log("error :>> ", error);
      }
    }

    if (idProcesados != "") {
      await consulta(
        `update tblmensajes m set m.procesado = 1, m.estado = 'Mensaje Enviado Correctamente', m.horaenvio = '${moment().format(
          "YYYY-MM-DD"
        )}'  where m.idmensaje in (` +
          idProcesados +
          ")",
        []
      );
    }
  } else {
    console.log(" No Se Puedo Enviar ");
  }
};
const EjecutarEnvio = async () => {
  while (true) {
    console.log("first");
    try {
      await enviarMensaje();
      await timeout(1000);
    } catch (error) {
      console.log("error :>> ", error);
    }
  }
};
const IniciarWhatsaap = (server) => {
  io = socketIo(server);
  //nicializo El Cliente
  client.initialize();
};

const timeout = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
module.exports = {
  enviarMensaje,
  IniciarWhatsaap,
};
