import { FileText, AlertTriangle, Shield, CreditCard, UserX, Scale } from 'lucide-react';

export default function TermsAndConditions() {
  return (
    <div className="min-h-screen bg-black py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-zinc-900 border border-red-800 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-red-600 p-3 rounded-xl">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Términos y Condiciones</h1>
              <p className="text-gray-400 text-sm mt-1">Última actualización: Diciembre 2024</p>
            </div>
          </div>

          <div className="bg-red-900/30 border border-red-700 rounded-xl p-6 mb-8 flex items-start gap-4">
            <AlertTriangle className="w-8 h-8 text-red-500 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-xl font-bold text-red-400 mb-2">ADVERTENCIA - CONTENIDO PARA ADULTOS</h2>
              <p className="text-red-200">
                Este sitio web contiene material explícito para adultos. Debes tener al menos 18 años de edad
                para acceder y utilizar InstanSex. Al usar este sitio, confirmas que eres mayor de edad y aceptas
                estos términos y condiciones.
              </p>
            </div>
          </div>

          <div className="space-y-8 text-gray-300">
            <section>
              <div className="flex items-center gap-3 mb-4">
                <Scale className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold text-white">1. Aceptación de Términos</h2>
              </div>
              <p className="leading-relaxed mb-3">
                Al acceder y utilizar InstanSex, aceptas estar legalmente vinculado por estos Términos y Condiciones.
                Si no estás de acuerdo con alguna parte de estos términos, no debes utilizar nuestros servicios.
              </p>
              <p className="leading-relaxed">
                Nos reservamos el derecho de modificar estos términos en cualquier momento. Es tu responsabilidad
                revisar periódicamente estos términos para estar al tanto de cualquier cambio.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold text-white">2. Restricción de Edad</h2>
              </div>
              <p className="leading-relaxed mb-3">
                Debes tener al menos 18 años de edad para:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Registrarte en InstanSex</li>
                <li>Crear y publicar anuncios</li>
                <li>Contactar a otros usuarios</li>
                <li>Utilizar cualquier servicio de la plataforma</li>
              </ul>
              <p className="leading-relaxed mt-3">
                Nos reservamos el derecho de solicitar verificación de edad en cualquier momento y de suspender
                o eliminar cuentas que no cumplan con este requisito.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <UserX className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold text-white">3. Conducta del Usuario</h2>
              </div>
              <p className="leading-relaxed mb-3">
                Al utilizar InstanSex, te comprometes a:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 mb-3">
                <li>No publicar contenido ilegal, difamatorio, obsceno o que viole derechos de terceros</li>
                <li>No hacerse pasar por otra persona o entidad</li>
                <li>No acosar, amenazar o intimidar a otros usuarios</li>
                <li>No utilizar la plataforma para actividades fraudulentas o engañosas</li>
                <li>No publicar contenido que involucre menores de edad</li>
                <li>No promocionar servicios ilegales</li>
              </ul>
              <p className="leading-relaxed">
                El incumplimiento de estas normas resultará en la suspensión inmediata y permanente de tu cuenta
                sin previo aviso y sin derecho a reembolso.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold text-white">4. Pagos y Reembolsos</h2>
              </div>
              <p className="leading-relaxed mb-3 font-semibold text-red-400">
                POLÍTICA DE NO REEMBOLSO
              </p>
              <p className="leading-relaxed mb-3">
                Todas las compras de monedas (coins), membresías VIP y servicios premium son FINALES y NO REEMBOLSABLES.
                Esto incluye pero no se limita a:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 mb-3">
                <li>Compra de coins/monedas</li>
                <li>Membresías VIP y VIP+</li>
                <li>Publicaciones destacadas</li>
                <li>Cualquier otro servicio de pago</li>
              </ul>
              <p className="leading-relaxed mb-3">
                Al realizar una compra, reconoces y aceptas expresamente esta política de no reembolso.
              </p>
              <p className="leading-relaxed">
                Los precios están sujetos a cambio sin previo aviso. Los cambios de precio no afectan las
                compras ya realizadas.
              </p>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-red-500" />
                <h2 className="text-2xl font-bold text-white">5. Privacidad y Seguridad</h2>
              </div>
              <p className="leading-relaxed mb-3">
                InstanSex se compromete a proteger tu información personal. Sin embargo, debes entender que:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 mb-3">
                <li>Eres responsable de mantener la confidencialidad de tu cuenta</li>
                <li>No compartimos tu información personal con terceros sin tu consentimiento</li>
                <li>Utilizamos medidas de seguridad para proteger tus datos</li>
                <li>No somos responsables de las interacciones fuera de la plataforma</li>
              </ul>
              <p className="leading-relaxed">
                Cualquier información que compartas en tus publicaciones es pública y bajo tu propia responsabilidad.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Propiedad Intelectual</h2>
              <p className="leading-relaxed mb-3">
                Al publicar contenido en InstanSex, garantizas que tienes los derechos necesarios sobre dicho contenido.
                Otorgas a InstanSex una licencia no exclusiva para usar, mostrar y distribuir tu contenido en la plataforma.
              </p>
              <p className="leading-relaxed">
                Todo el contenido de la plataforma (diseño, logos, marcas) es propiedad de InstanSex y está protegido
                por las leyes de propiedad intelectual.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">7. Limitación de Responsabilidad</h2>
              <p className="leading-relaxed mb-3">
                InstanSex es una plataforma de anuncios clasificados. No somos responsables de:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 mb-3">
                <li>La veracidad de los anuncios publicados</li>
                <li>Las transacciones realizadas fuera de la plataforma</li>
                <li>La calidad de los servicios anunciados</li>
                <li>Encuentros físicos entre usuarios</li>
                <li>Daños o perjuicios derivados del uso de la plataforma</li>
              </ul>
              <p className="leading-relaxed">
                Usas este servicio bajo tu propio riesgo. InstanSex no será responsable de ningún daño directo,
                indirecto, incidental o consecuencial.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">8. Suspensión y Terminación</h2>
              <p className="leading-relaxed mb-3">
                Nos reservamos el derecho de suspender o terminar tu cuenta en cualquier momento por:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4 mb-3">
                <li>Violación de estos Términos y Condiciones</li>
                <li>Conducta inapropiada o abusiva</li>
                <li>Actividad fraudulenta o ilegal</li>
                <li>Cualquier razón que consideremos justificada</li>
              </ul>
              <p className="leading-relaxed">
                La terminación de tu cuenta no te da derecho a ningún reembolso de compras realizadas.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">9. Modificaciones del Servicio</h2>
              <p className="leading-relaxed">
                InstanSex se reserva el derecho de modificar, suspender o discontinuar cualquier aspecto del servicio
                en cualquier momento sin previo aviso y sin responsabilidad alguna.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">10. Jurisdicción y Ley Aplicable</h2>
              <p className="leading-relaxed mb-3">
                Estos Términos y Condiciones se regirán e interpretarán de acuerdo con las leyes de Bolivia.
                Cualquier disputa relacionada con estos términos estará sujeta a la jurisdicción exclusiva de
                los tribunales bolivianos.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">11. Contacto</h2>
              <p className="leading-relaxed">
                Si tienes preguntas sobre estos Términos y Condiciones, puedes contactarnos a través de los
                canales oficiales de InstanSex.
              </p>
            </section>

            <div className="bg-zinc-800 border border-zinc-700 rounded-xl p-6 mt-8">
              <p className="text-center text-gray-400">
                Al utilizar InstanSex, reconoces que has leído, entendido y aceptado estos Términos y Condiciones
                en su totalidad.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
