# Inteligencia fechada

Para cada componente recoge producto, ecosistema, edición, rama, compilación, origen, revisión de distribución, entorno y fecha. No publiques inventarios privados. Consulta avisos oficiales con identificadores de producto públicos, sin enviar archivos ni datos del proyecto. Contrasta el proveedor que mantiene el paquete con el fabricante original. No compares versiones como cadenas. Si las condiciones de aplicación o el parche incorporado no se pueden verificar, registra incertidumbre.

Clasifica cada aviso publicado como confirmado aplicable, potencial, no afectado, corregido por distribución, mitigado o pendiente. Anota por separado disponibilidad de parche y fin de soporte. Conserva URL primaria, fecha de consulta, versión corregida, mitigación oficial, confianza, responsable y próxima revisión. Deduplica CVE y alias por componente. Una versión antigua no implica por sí sola afectación. Si falta red indica fecha del último contraste y no declares actualidad.

- [Soporte PHP](https://www.php.net/supported-versions.php) y [configuración Nginx](https://nginx.org/en/docs/http/ngx_http_core_module.html#listen). Completa con el boletín oficial de la distribución.
- [OSV](https://osv.dev/) para software abierto. [CISA KEV](https://github.com/cisagov/kev-data) y [FIRST EPSS](https://www.first.org/epss/) para contexto de priorización, nunca como evidencia de incidente local.
- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks), [NIST CSF](https://www.nist.gov/cyberframework) y [OWASP ASVS](https://asvs.owasp.org/) como marcos. Cita versión, requisito y equivalencia cuando se solicite cumplimiento. Los ID SEC son internos.
- [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) y [aislamiento multi-tenant](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html) para requisitos de registro y separación.

Para cualquier otra tecnología busca primero el manual y boletín oficiales de la versión realmente instalada. No incorpores un aviso temporal como regla permanente.
