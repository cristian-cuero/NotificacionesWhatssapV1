const moment = require("moment");
const consulta = require("../DB/DBConection");
const EnvioSMS = require("./EnvioSMS");

//**Clase Encargada De Consultar Los Mensjes De Texto
const ConsultarSMS = async () => {
  let sql;
  let smsConcatenado;
  let parametros = [];
  // es para enviar mensajes atrasadas o solo los actuales

  if (parseInt(process.env.atraso) === 0) {
    sql =
      "select first(50)  * from  tblmensajes m where m.fecha >= ?  and m.procesado = 0 " 
    parametros.push(moment().format('YYYY-MM-DD'));
  } else {
    sql = "select first(50)  * from  tblmensajes m where  m.procesado = 0 "  
    parametros = [];
  }
 // if (parseInt(process.env.isSMS) === 0) {
    sql += " and m.TIPOMENSAJE = 'WHATSAPP'";
  //}

  //*realiza la consulta de los mensajes

  const res = await consulta(sql, parametros);
  let id = null;

  const body = {
    idSmsCategory: 2,
    name: "Envio Pisco Nueva Api",
    //receiver: "" antes
    receiver: [],
    //notification: false, antes
    // email: "", antes
    //idSmsCategory: "2737", antes
    //datesend: "", antes
    // datenow: true,antes
    // timezone: "-0500",antes
    // morecaracter: true antes
    scheduleDate: moment().format("YYYY-MM-DD HH:mm:ss"),
    type: "lote",
    track: 0,
    dateNow: 0,
    sendPush: 1,
    api: 1,
    notification: 1,
    email: "",
  };

  //*Se Construye Los JSON Para El Envio De Los Mensajes
  const mensaje = res.map(function (ms) {
    if (!id) {
      id = ms.IDMENSAJE;
    } else {
      id = id + "," + ms.IDMENSAJE;
    }
    return {
      indicative: "57",
      phone: ms.CELULAR.trim(),
      message: ms.MENSAJE.trim(),
      id: (parseInt(process.env.isSMS) === 0) ? ms.IDMENSAJE : undefined
    };
  });

  const sms = {
    mensaje,
  };

  if (parseInt(process.env.isSMS) === 0 ){

    return {
      mensaje,
      id
    }
  }

  const smsLote = sms.mensaje;

  //smsConcatenado = '';
  // for (const msg of smsLote) {
  // smsConcatenado = smsConcatenado + msg.lote;
  // }

  body.receiver = smsLote; //smsConcatenado.substring(0, smsConcatenado.length - 2)

  //*envio Los Mensajes
  //await EnvioSMS();
  if (id) {
    await EnvioSMS(body, id);
  }
};

module.exports = ConsultarSMS;
