const axios = require("axios");
const consulta = require("../DB/DBConection");
const moment = require("moment");
const EnviarCorreo = require("./EnviarCorreo");
const { Logs } = require("./Logs");
const ConsultarSMS = require("../helper/ConsultarSMS");
const EnvioSMS = require("./EnvioSMS");

//!Funcion Encargada De Realizar El Envio De Los Mensajes De Al Api De Tuloenvia
const ConsultarCupo = async () => {
  // await EnviarCorreo();

  const body = {
    name: "Envio Pisco Service Stock",
    notification: false,
    email: "",
    receiver: "57;" + process.env.celularUno + ";" + process.env.mensajenoti + "&&57;" + process.env.celularDos + ";" + process.env.mensajenoti,
    idSmsCategory: "2737",
    datesend: "",
    datenow: true,
    timezone: "-0500",
    morecaracter: true

  }

  const config = {
    headers: {
      "X-Apikey": process.env.apikey,
      "X-Secret": process.env.apiSecret
    },
  };

  try {
    const resp = await axios.get(process.env.urlCupo, config);
    if (resp.status === 200) {
      const { data } = resp;
      const { message } = data;
      const { Amount } = message[0];
      if (parseInt(Amount) >= parseInt(process.env.stockMin)) {
        await ConsultarSMS()
      } else {
        if (moment(process.env.fechastock).format("YYYY-MM-DD") < moment().format("YYYY-MM-DD")) {
          //actualiza la fecha stock
          await consulta(
            `update TBLPARAMETROSMODEM m set m.FECHASTOCK = '${moment().format(
              "YYYY-MM-DD"
            )}'`,
            []
          );
          await EnvioSMS(body, "");
          await EnviarCorreo();
        } else {
          if (parseInt(Amount) > 0) {
            await ConsultarSMS()
          }
        }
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

module.exports = ConsultarCupo;
