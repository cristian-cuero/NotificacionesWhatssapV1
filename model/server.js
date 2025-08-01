//modelo del servidor
//libreria Externa
const express = require("express");
//uso de cors
const cors = require("cors");
const consulta = require("../DB/DBConection");
const { Logs } = require("../helper/Logs");
const ConsultarCupo = require("../helper/ConsultarCupo");
const { IniciarWhatsaap } = require("../helper/Whatsaap");

const http = require("http");

class Server {
  //constructor
  constructor() {
    this.app = express();
    this.port = process.env.puerto;
    this.server = http.createServer(this.app);
    //paths de rutas
    this.paths = {
      usuarios: "/api/users",
    };

    this.middleware();
    //rutas de la aplicacion
    // this.routes();
    
    this.ejecutarEnvio()

    Logs();
  }

  //para que escuche la aplicacion
  listen() {
    this.server.listen(this.port, () => {
      console.log(`Backend corriendo en http://localhost:${this.port}`);
    })
  
  }

  //crea la configuracion de los parametros necesarias para loguearse
  async conectarDD() {
    try {
      const res = await consulta("select * from tblparametrosmodem");
      process.env.apikey = res[0].USUARIO;
      process.env.apiSecret = res[0].CONTRASENA;
      process.env.atraso = res[0].ENVIARATRASADOS;
      process.env.passwordmail = res[0].PASSWORDMAIL;
      process.env.correosNoti = res[0].CORREOS;
      process.env.mensajenoti = res[0].MENSAJESTOCK;
      process.env.stockMin = res[0].STOCKMINIMO;
      process.env.celularUno = res[0].CELULARUNO;
      process.env.celularDos = res[0].CELULARDOS;
      process.env.fechastock = res[0].FECHASTOCK;
      process.env.prefijo = res[0].PREFIJOWHA;
      process.env.isSMS = res[0].ISSMS;
       //consultar cupo
      // if (res[0].ISSMS === 1 ){
      //   await ConsultarCupo()
      // }else{
        
          IniciarWhatsaap(this.server)
         
         
      //}
      
      
    } catch (error) {
      Logs(JSON.stringify(error));
    }
  }

  //ejecutar envio
  async ejecutarEnvio() {

    IniciarWhatsaap(this.server)
    // let i = 0;
    // let isFor = true
    // if (!process.env.isSMS) process.env.isSMS = 1
    // while (isFor) {
    //   const arrayCone = process.env.arrayCnx.split(',')
    //   if( i === arrayCone.length){
    //     i = 0;
    //   }
    //   process.env.cnxP = arrayCone[i].trim();
    //   i++;
    //   console.log("first");
    //   await this.conectarDD();  
    //  await this.timeout(10000)
    //  if (parseInt(process.env.isSMS)  === 0) isFor = false; 
    // }
  }

  timeout(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  middleware() {
    // uso de cors
    this.app.use(cors());
    //lectura y pareson de json
    this.app.use(express.json());

    this.app.use(express.static( 'public'))
  
  }
}
//exportar
module.exports = Server;
