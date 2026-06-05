import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import logoSvg from '../assets/logo.svg';
import { Distrito } from '../types';
import CustomSelect from '../components/CustomSelect';
import { 
  Building2, 
  MapPin, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  MessageCircle, 
  ArrowLeft, 
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';

interface AuthViewProps {
  onSuccess: (view: string) => void;
}

export default function AuthView({ onSuccess }: AuthViewProps) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  // Form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [telefono, setTelefono] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [distritoId, setDistritoId] = useState('');

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [districts, setDistricts] = useState<Distrito[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Loading master location districts for register dropdown selector
  useEffect(() => {
    async function loadLocations() {
      try {
        const res = await fetch('/api/locations');
        if (res.ok) {
          const locs = await res.json();
          if (locs.length > 0 && locs[0].distritos) {
            setDistricts(locs[0].distritos);
          }
        }
      } catch (err) {
        // Soft logging
      }
    }
    loadLocations();
  }, []);

  const districtOptions = [
    { value: '', label: 'Seleccione su distrito administrativo' },
    ...districts.map(d => ({ value: d.id, label: d.nombre }))
  ];

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setErrorMsg(null);
    setFormErrors({});
    setLoading(true);

    const payload = isLogin 
      ? { email, password } 
      : { email, password, nombre, apellidos, telefono, whatsapp, distritoId };

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          // Zod nested form mapping
          const mapped: Record<string, string> = {};
          Object.keys(data.errors).forEach(k => {
            mapped[k] = Array.isArray(data.errors[k]) ? data.errors[k][0] : data.errors[k];
          });
          setFormErrors(mapped);
          throw new Error('Por favor corrija los campos inválidos.');
        } else {
          throw new Error(data.error || 'Ocurrió un error inesperado al procesar autenticación.');
        }
      }

      // Login success: populate state
      login(data.user, data.token);
      const redirect = new URLSearchParams(window.location.search).get('redirect');
      if (redirect) {
        navigate(redirect);
      } else {
        onSuccess('dashboard');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error de conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-8 md:py-16">
      
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-sm space-y-6">
        
        {/* Header styling */}
        <div className="text-center space-y-2">
          <div className="flex justify-center items-center select-none pb-2">
            <div className="flex items-center gap-2.5">
              <img src={logoSvg} alt="Logo SoyDeCix" className="h-10 w-auto" />
              <div className="text-3xl font-black tracking-tight italic leading-none text-slate-900">
                SoyDe<span className="text-orange-500">Cix</span>
              </div>
            </div>
          </div>
          <h2 className="font-display text-xl font-extrabold text-slate-900 tracking-tight">
            {isLogin ? 'Ingresa a SoyDeCix' : 'Forma parte de SoyDeCix'}
          </h2>
          <p className="text-xs text-slate-500 font-medium leading-none">
            {isLogin ? 'Administra tus publicaciones and anuncios favoritos de Chiclayo' : 'Publica clasificados de forma gratuita e ilimitada'}
          </p>
        </div>

        {/* Global error card */}
        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 p-3 text-xs text-red-700 font-semibold leading-relaxed">
            <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* REGISTER EXTRA FIELDS */}
          {!isLogin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Nombre */}
              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Nombre</label>
                <div className="flex items-center h-10 bg-slate-50 border border-slate-200 rounded-full px-4 text-xs font-semibold focus-within:border-blue-500">
                  <User className="h-4 w-4 text-slate-400 mr-2" />
                  <input 
                    type="text" 
                    required={!isLogin}
                    placeholder="Ej. Gerson"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full bg-transparent focus:outline-none"
                  />
                </div>
                {formErrors.nombre && <p className="text-[10px] font-sans text-red-600 mt-0.5 font-bold">{formErrors.nombre}</p>}
              </div>

              {/* Apellidos */}
              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Apellidos</label>
                <div className="flex items-center h-10 bg-slate-50 border border-slate-200 rounded-full px-4 text-xs font-semibold focus-within:border-blue-500">
                  <User className="h-4 w-4 text-slate-400 mr-2" />
                  <input 
                    type="text" 
                    required={!isLogin}
                    placeholder="Ej. García"
                    value={apellidos}
                    onChange={(e) => setApellidos(e.target.value)}
                    className="w-full bg-transparent focus:outline-none"
                  />
                </div>
                {formErrors.apellidos && <p className="text-[10px] font-sans text-red-600 mt-0.5 font-bold">{formErrors.apellidos}</p>}
              </div>

              {/* Teléfono */}
              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Celular de Contacto</label>
                <div className="flex items-center h-10 bg-slate-50 border border-slate-200 rounded-full px-4 text-xs font-semibold focus-within:border-blue-500">
                  <Phone className="h-4 w-4 text-slate-400 mr-2" />
                  <input 
                    type="tel" 
                    placeholder="Ej. 955443322"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    className="w-full bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* WhatsApp */}
              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">WhatsApp Publicaciones</label>
                <div className="flex items-center h-10 bg-slate-50 border border-slate-200 rounded-full px-4 text-xs font-semibold focus-within:border-blue-500">
                  <MessageCircle className="h-4 w-4 text-slate-400 mr-2" />
                  <input 
                    type="text" 
                    required={!isLogin}
                    placeholder="Ej. 955443322"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* Distrito selector dropdown */}
              <div className="col-span-1 sm:col-span-2 min-w-0">
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Tu distrito principal (En Chiclayo)</label>
                <CustomSelect
                  value={distritoId}
                  onChange={setDistritoId}
                  options={districtOptions}
                  placeholder="Seleccione su distrito administrativo"
                  label="Seleccionar Distrito / Zona"
                  icon={<MapPin className="h-4 w-4 text-slate-400" />}
                />
              </div></div>

          )}

          {/* Email */}
          <div>
            <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Correo Electrónico</label>
            <div className="flex items-center h-10 bg-slate-50 border border-slate-200 rounded-full px-4 text-xs font-semibold focus-within:border-blue-500">
              <Mail className="h-4 w-4 text-slate-400 mr-2" />
              <input 
                type="email" 
                required
                placeholder="usuario@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent focus:outline-none"
              />
            </div>
            {formErrors.email && <p className="text-[10px] font-sans text-red-600 mt-0.5 font-bold">{formErrors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Contraseña</label>
            <div className="flex items-center h-10 bg-slate-50 border border-slate-200 rounded-full px-4 text-xs font-semibold focus-within:border-blue-500">
              <Lock className="h-4 w-4 text-slate-400 mr-2" />
              <input 
                type={showPassword ? 'text' : 'password'} 
                required
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent focus:outline-none"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {formErrors.password && <p className="text-[10px] font-sans text-red-600 mt-0.5 font-bold">{formErrors.password}</p>}
          </div>

          {/* Core submit button */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-full border border-transparent shadow shadow-blue-500/10 transition active:scale-95 disabled:opacity-50 cursor-pointer pt-0.5"
          >
            {loading ? 'Procesando credenciales...' : isLogin ? 'Ingresar ahora' : 'Registrar mi cuenta'}
          </button>
        </form>

        {/* Footer selector switch toggle */}
        <div className="border-t border-slate-100 pt-4 text-center">
          <p className="text-xs text-slate-500 font-medium">
            {isLogin ? '¿No eres miembro registrado?' : '¿Ya tienes una cuenta activa?'}
            <button 
              type="button"
              onClick={() => { setIsLogin(!isLogin); setErrorMsg(null); setFormErrors({}); }}
              className="text-blue-600 hover:underline font-bold ml-1"
            >
              {isLogin ? 'Crea una cuenta gratis' : 'Inicia Sesión'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
