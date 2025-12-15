# Configuración de Dominio para Bolt.new

## Estado Actual
- Proyecto principal: **instansex**
- Base de datos: Supabase (pfwfqdqkmfaqzesjhnzr.supabase.co)
- Versión: 2.1.0

## Instrucciones para configurar dominio en Bolt

1. **Eliminar proyecto duplicado primero**
   - Ve a Settings del proyecto duplicado
   - Elimina "instansex (duplicated)"

2. **Configurar dominio en proyecto original**
   - Abre el proyecto "instansex" (el original)
   - Ve a la sección "Domains & Hosting"
   - Si dice "Failed to load domain entries", refresca la página

3. **Agregar dominio personalizado**
   - Click en "Add domain alias"
   - Ingresa tu dominio
   - Sigue las instrucciones de DNS que te proporcione Bolt

4. **Configuración DNS (cuando tengas tu dominio)**
   ```
   Tipo: A o CNAME
   Host: @ (o tu subdominio)
   Valor: [El que te proporcione Bolt]
   ```

5. **Verificación**
   - Espera a que propague el DNS (puede tomar 24-48 horas)
   - Verifica en "DNS Settings" que esté correctamente configurado

## Notas importantes
- SIEMPRE usa el proyecto "instansex" original
- NO trabajes en el proyecto duplicado
- Cada vez que hagas cambios, publica desde el proyecto original
- El dominio debe estar configurado solo en UN proyecto

## Variables de entorno ya configuradas
✓ VITE_SUPABASE_URL
✓ VITE_SUPABASE_ANON_KEY

## Próximos pasos después de configurar dominio
1. Actualizar las URLs permitidas en Supabase Authentication
2. Agregar el dominio a las CORS policies si es necesario
3. Actualizar las redirect URLs en Supabase
