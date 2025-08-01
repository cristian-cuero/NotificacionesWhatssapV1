const axios = require("axios");
const consulta = require("../DB/DBConection");
const moment = require("moment");
const EnviarCorreo = require("./EnviarCorreo");
const { Logs } = require("./Logs");

//!Funcion Encargada De Realizar El Envio De Los Mensajes De Al Api De Tuloenvia
const EnvioSMS = async (body = {}, id = '') => {
  // await EnviarCorreo();
  json = JSON.stringify(body);

  const config = {
    headers: {
      "Content-Type": "application/json",
      "X-Apikey": process.env.apikey,
      "X-Secret": process.env.apiSecret
    },
  };

  try {
    const resp = await axios.post(process.env.url, json, config);
    if (resp.status === 200) {
      const { data } = resp;
      const { message } = data;
      if (message === "Se ha creado el lote de sms!") {
        if (id != "") {
          await consulta(
            `update tblmensajes m set m.procesado = 1, m.estado = 'Mensaje Enviado Correctamente', m.horaenvio = '${moment().format(
              "YYYY-MM-DD"
            )}'  where m.idmensaje in (` + id + ')',
            []
          );
        }
      } else {
        const texto = codigo + mensaje
        Logs(texto);
      }
    }
    else {
      Logs(JSON.stringify(resp))
    }
    console.log('second')

  } catch (error) {
    Logs(JSON.stringify(error));
  }
};

module.exports = EnvioSMS;
