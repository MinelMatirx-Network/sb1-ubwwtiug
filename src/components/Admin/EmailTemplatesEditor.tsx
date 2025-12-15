import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { FileText, Save, Eye, Code, AlertCircle, CheckCircle2, Loader, Lock, Mail } from 'lucide-react';

interface EmailTemplate {
  id: string;
  template_type: string;
  subject: string;
  html_content: string;
  text_content: string;
  variables: string[];
  is_active: boolean;
}

const TEMPLATE_TYPES = [
  {
    value: 'password_reset',
    label: 'Reseteo de Contraseña',
    description: 'Email enviado cuando un usuario solicita restablecer su contraseña',
    variables: ['username', 'email', 'reset_link', 'site_name', 'date'],
    icon: Lock,
    selectedClass: 'bg-gradient-to-br from-blue-600 to-blue-700'
  }
];

export default function EmailTemplatesEditor() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .order('template_type');

      if (error) throw error;
      setTemplates(data || []);

      if (data && data.length > 0) {
        setSelectedTemplate(data[0]);
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedTemplate) return;

    setSaving(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('email_templates')
        .update({
          subject: selectedTemplate.subject,
          html_content: selectedTemplate.html_content,
          text_content: selectedTemplate.text_content,
          is_active: selectedTemplate.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedTemplate.id);

      if (error) throw error;

      setMessage({ type: 'success', text: 'Plantilla guardada exitosamente' });
      await loadTemplates();
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const getPreviewContent = () => {
    if (!selectedTemplate) return '';

    const currentDate = new Date().toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return selectedTemplate.html_content
      .replace(/\{\{username\}\}/g, 'Juan Pérez')
      .replace(/\{\{email\}\}/g, 'usuario@example.com')
      .replace(/\{\{reset_link\}\}/g, 'https://instansex.com/reset-password?token=ejemplo123')
      .replace(/\{\{site_name\}\}/g, 'InstanSex')
      .replace(/\{\{date\}\}/g, currentDate);
  };

  const insertVariable = (variable: string) => {
    if (!selectedTemplate) return;

    const textarea = document.querySelector('textarea[name="html_content"]') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = selectedTemplate.html_content;
    const before = text.substring(0, start);
    const after = text.substring(end);
    const newText = before + `{{${variable}}}` + after;

    setSelectedTemplate({
      ...selectedTemplate,
      html_content: newText,
    });

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + variable.length + 4, start + variable.length + 4);
    }, 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader className="w-8 h-8 text-red-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 rounded-2xl border border-red-900/20 shadow-2xl p-8">
      <div className="flex items-center gap-4 mb-8 pb-6 border-b border-zinc-800">
        <div className="p-4 bg-gradient-to-br from-red-600 to-red-700 rounded-xl shadow-lg shadow-red-900/50">
          <FileText className="w-7 h-7 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-white mb-1">Plantillas de Email</h2>
          <p className="text-gray-400">Personaliza los correos que se envían a los usuarios</p>
        </div>
      </div>

      {message && (
        <div className={`mb-6 p-5 rounded-xl flex items-center gap-3 shadow-lg backdrop-blur-sm transition-all duration-300 ${
          message.type === 'success'
            ? 'bg-green-500/10 border-2 border-green-500/40 shadow-green-500/20'
            : 'bg-red-500/10 border-2 border-red-500/40 shadow-red-500/20'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle2 className="w-6 h-6 text-green-400" />
          ) : (
            <AlertCircle className="w-6 h-6 text-red-400" />
          )}
          <p className={`font-medium ${message.type === 'success' ? 'text-green-300' : 'text-red-300'}`}>
            {message.text}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-red-500" />
            Tipo de Plantilla
          </h3>
          <div className="space-y-3">
            {TEMPLATE_TYPES.map(type => {
              const template = templates.find(t => t.template_type === type.value);
              const Icon = type.icon;
              const isSelected = selectedTemplate?.template_type === type.value;

              return (
                <button
                  key={type.value}
                  onClick={() => template && setSelectedTemplate(template)}
                  className={`w-full text-left p-4 rounded-xl transition-all duration-300 group relative overflow-hidden shadow-md hover:shadow-xl ${
                    isSelected
                      ? `${type.selectedClass} text-white shadow-2xl scale-105`
                      : 'bg-zinc-800/50 text-gray-300 hover:bg-zinc-800 border border-zinc-700/50 hover:scale-102'
                  }`}
                >
                  <div className="relative z-10 flex items-start gap-3">
                    <div className={`p-2.5 rounded-xl transition-all ${isSelected ? 'bg-white/20' : 'bg-zinc-700/50 group-hover:bg-zinc-700'}`}>
                      <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm mb-1.5">{type.label}</div>
                      <div className={`text-xs leading-relaxed ${isSelected ? 'opacity-95' : 'opacity-70'}`}>
                        {type.description}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3">
          {selectedTemplate && (
            <div className="space-y-6">
              <div className="bg-zinc-800/30 backdrop-blur-sm rounded-xl p-5 border border-zinc-700/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={selectedTemplate.is_active}
                    onChange={(e) => setSelectedTemplate({ ...selectedTemplate, is_active: e.target.checked })}
                    className="w-5 h-5 rounded bg-zinc-900 border-zinc-600 text-red-600 focus:ring-red-500 focus:ring-2 cursor-pointer transition-all"
                  />
                  <label htmlFor="is_active" className="text-white font-bold cursor-pointer select-none">
                    Plantilla activa
                  </label>
                  {selectedTemplate.is_active && (
                    <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded-full border border-green-500/30">
                      ACTIVA
                    </span>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all duration-300 shadow-md ${
                      showPreview
                        ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-red-900/50 hover:shadow-lg hover:shadow-red-900/70'
                        : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 border border-zinc-700'
                    }`}
                  >
                    {showPreview ? (
                      <>
                        <Code className="w-5 h-5" />
                        Editar
                      </>
                    ) : (
                      <>
                        <Eye className="w-5 h-5" />
                        Vista Previa
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="bg-zinc-800/30 backdrop-blur-sm rounded-xl p-5 border border-zinc-700/50">
                <label className="block text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-red-500" />
                  Asunto del Email
                </label>
                <input
                  type="text"
                  value={selectedTemplate.subject}
                  onChange={(e) => setSelectedTemplate({ ...selectedTemplate, subject: e.target.value })}
                  placeholder="Asunto del correo"
                  className="w-full bg-zinc-900 border-2 border-zinc-700 text-white rounded-xl px-5 py-3.5 focus:outline-none focus:border-red-500 focus:shadow-lg focus:shadow-red-900/20 transition-all placeholder:text-gray-500"
                />
              </div>

              {!showPreview ? (
                <>
                  <div className="bg-zinc-800/30 backdrop-blur-sm rounded-xl p-5 border border-zinc-700/50">
                    <div className="mb-4">
                      <label className="block text-sm font-bold text-white mb-3 flex items-center gap-2">
                        <Code className="w-4 h-4 text-red-500" />
                        Contenido HTML
                      </label>
                      <div className="flex flex-wrap gap-2 mb-3 p-3 bg-zinc-900/50 rounded-lg border border-zinc-700">
                        <span className="text-xs font-bold text-gray-400 self-center">Variables disponibles:</span>
                        {(TEMPLATE_TYPES.find(t => t.value === selectedTemplate.template_type)?.variables || []).map(variable => (
                          <button
                            key={variable}
                            onClick={() => insertVariable(variable)}
                            className="text-xs bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-4 py-2 rounded-lg font-bold transition-all shadow-md hover:shadow-lg hover:scale-105"
                          >
                            {`{{${variable}}}`}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      name="html_content"
                      value={selectedTemplate.html_content}
                      onChange={(e) => setSelectedTemplate({ ...selectedTemplate, html_content: e.target.value })}
                      rows={15}
                      className="w-full bg-zinc-900 border-2 border-zinc-700 text-white rounded-xl px-5 py-4 focus:outline-none focus:border-red-500 focus:shadow-lg focus:shadow-red-900/20 font-mono text-sm transition-all placeholder:text-gray-500"
                      placeholder="Contenido HTML del email"
                    />
                  </div>

                  <div className="bg-zinc-800/30 backdrop-blur-sm rounded-xl p-5 border border-zinc-700/50">
                    <label className="block text-sm font-bold text-white mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-red-500" />
                      Contenido de Texto Plano (fallback)
                    </label>
                    <textarea
                      value={selectedTemplate.text_content}
                      onChange={(e) => setSelectedTemplate({ ...selectedTemplate, text_content: e.target.value })}
                      rows={8}
                      className="w-full bg-zinc-900 border-2 border-zinc-700 text-white rounded-xl px-5 py-4 focus:outline-none focus:border-red-500 focus:shadow-lg focus:shadow-red-900/20 transition-all placeholder:text-gray-500"
                      placeholder="Versión en texto plano del email"
                    />
                  </div>
                </>
              ) : (
                <div className="bg-zinc-800/30 backdrop-blur-sm rounded-xl p-5 border border-zinc-700/50">
                  <label className="block text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-red-500" />
                    Vista Previa del Email
                  </label>
                  <div className="bg-white rounded-xl p-6 border-2 border-zinc-700 overflow-auto max-h-[600px] shadow-lg">
                    <div dangerouslySetInnerHTML={{ __html: getPreviewContent() }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-3 flex items-center gap-2 bg-zinc-900/50 px-4 py-2 rounded-lg border border-zinc-700">
                    <AlertCircle className="w-4 h-4 text-blue-400" />
                    Las variables se reemplazan con datos de ejemplo en la vista previa
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-900/50 hover:shadow-xl hover:shadow-red-900/70 hover:scale-[1.02]"
                >
                  {saving ? (
                    <>
                      <Loader className="w-6 h-6 animate-spin" />
                      <span className="text-lg">Guardando cambios...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-6 h-6" />
                      <span className="text-lg">Guardar Plantilla</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-gradient-to-br from-zinc-800/60 to-zinc-800/40 backdrop-blur-sm rounded-xl p-6 border border-zinc-700/50 shadow-xl">
                <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-red-500" />
                  Guía de Variables
                </h3>
                <div className="space-y-4">
                  <div className="bg-zinc-900/40 p-4 rounded-lg border border-zinc-700/50">
                    <p className="text-xs text-gray-400 mb-2 font-bold uppercase tracking-wide">Variables Comunes:</p>
                    <ul className="space-y-2 text-sm text-gray-300">
                      <li className="flex items-start gap-2">
                        <code className="text-red-400 bg-zinc-900 px-3 py-1 rounded-lg font-bold border border-zinc-700">{`{{username}}`}</code>
                        <span className="self-center">- Nombre del usuario</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <code className="text-red-400 bg-zinc-900 px-3 py-1 rounded-lg font-bold border border-zinc-700">{`{{email}}`}</code>
                        <span className="self-center">- Email del usuario</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <code className="text-red-400 bg-zinc-900 px-3 py-1 rounded-lg font-bold border border-zinc-700">{`{{site_name}}`}</code>
                        <span className="self-center">- Nombre del sitio (InstanSex)</span>
                      </li>
                    </ul>
                  </div>
                  {selectedTemplate?.template_type === 'password_reset' && (
                    <div className="bg-blue-900/20 p-4 rounded-lg border border-blue-700/50">
                      <p className="text-xs text-blue-400 mb-2 font-bold uppercase tracking-wide">Variables de Reseteo:</p>
                      <ul className="space-y-2 text-sm text-gray-300">
                        <li className="flex items-start gap-2">
                          <code className="text-blue-400 bg-zinc-900 px-3 py-1 rounded-lg font-bold border border-zinc-700">{`{{reset_link}}`}</code>
                          <span className="self-center">- Enlace para resetear contraseña</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <code className="text-blue-400 bg-zinc-900 px-3 py-1 rounded-lg font-bold border border-zinc-700">{`{{date}}`}</code>
                          <span className="self-center">- Fecha de la solicitud</span>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
                <div className="mt-4 p-4 bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border-2 border-yellow-700/40 rounded-xl shadow-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-100 font-bold mb-1">Tip importante:</p>
                      <p className="text-xs text-yellow-200/90 leading-relaxed">
                        Las plantillas se procesan automáticamente cuando se envían emails. Los cambios aquí afectan todos los emails futuros.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
