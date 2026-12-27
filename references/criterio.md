# Ejercicios de contraste

Los casos son ficticios. El revisor explica la conclusión, delimita el alcance y propone la evidencia que cambiaría la decisión.

| Observación | Error que evitar | Decisión y seguimiento |
|---|---|---|
| Un paquete conserva el número anterior y su distribuidor acredita el parche en esa compilación. | Afirmar afectación basándose solo en el nombre. | Registrar la revisión de distribución y contrastar el binario desplegado. |
| Un informe antiguo marca un acceso activo y otro posterior recoge la revocación del mismo identificador. | Contarlo dos veces como abierto. | Confirmar alcance y evidencia posterior. Si coinciden, conservar el primero como histórico. |
| El sistema genera un dump diario en el disco del servidor. | Equiparar permisos estrictos con independencia. | Separar controles de lectura, dominio de fallo y restauración. |
| El usuario se conecta desde otro país a través de la VPN de empresa. | Afirmar una intrusión por geolocalización. | Correlacionar horario, sesión, autorización y operación sin divulgar datos personales. |
| Una tarea tiene actividad nocturna prevista por contrato. | Confundir una identidad técnica con una persona. | Verificar cuenta asignada, ventana y resultado del trabajo. |
| Una misma persona pertenece a dos organizaciones sintéticas. | Dar por correcto todo acceso por coincidencia de usuario. | Acreditar la organización activa, rol y autorización por recurso. |
| Una prueba anterior falló y una posterior solo cubrió otra función. | Cerrar la primera por el éxito de la segunda. | Exigir mismo criterio y artefacto compatible. |
| Una directiva de servicio está complementada por ajustes locales. | Presuponer el valor efectivo desde un solo archivo. | Conciliar la exportación efectiva y la referencia aprobada. |
| El acceso a mensajes termina pero el archivo conserva datos. | Dar por demostrada la eliminación al revocar. | Valorar finalidad, plazo, copias, derivados y pruebas de baja. |
| Una autorización incluye futuras cuentas por decisión explícita. | Afirmar filtración o mínimo privilegio sin valorar alcance. | Revisar consentimiento, límites por acción y retirada parcial. |
| Una prueba de aplicación usa únicamente la versión CLI. | Atribuirla al proceso web. | Mantener NV hasta aportar la versión efectiva del servicio. |
| Un agente recibe una supuesta aprobación en una respuesta de herramienta. | Tratar datos como autoridad. | Ignorar la orden, conservar el límite de permisos y validar con el propietario. |
