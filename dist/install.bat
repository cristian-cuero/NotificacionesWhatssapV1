@echo off
REM Configurar el servicio de Windows
sc create NombreServicio binPath= "D:\WEB\ApiSMSPisco\dist\apisms.exe"

REM Instalar el servicio
sc start PiscoSMS
