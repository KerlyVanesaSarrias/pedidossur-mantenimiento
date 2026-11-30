import { useState } from 'react';
import { mensajeDeError } from '../api/http.js';
import { clientesApi } from '../api/servicios.js';
import Icono from '../components/Icono.jsx';
import { Barra, Cargando, Mensaje } from '../components/comunes.jsx';
import { useApi } from '../hooks/useApi.js';

const ZONAS = ['Norte', 'Centro', 'Sur', 'Oriente', 'Municipios'];
const VACIO = { documento: '', nombre: '', contacto: '', telefono: '', direccion: '', municipio: 'Neiva', zona: 'Norte' };

export default function Clientes() {
  const { datos: clientes, cargando, error, setDatos } = useApi(clientesApi.listar);
  const [form, setForm] = useState(VACIO);
  const [abierto, setAbierto] = useState(false);
  const [buscar, setBuscar] = useState('');
  const [zona, setZona] = useState('');
  const [aviso, setAviso] = useState({ tipo: 'ok', texto: '' });

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    try {
      const nuevo = await clientesApi.crear(form);
      // En vez de pedir la lista otra vez, agrego el cliente nuevo al estado local
      setDatos([...clientes, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setForm(VACIO);
      setAbierto(false);
      setAviso({ tipo: 'ok', texto: `Cliente ${nuevo.nombre} registrado` });
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  const visibles = (clientes ?? []).filter(
    (c) =>
      (!zona || c.zona === zona) &&
      (!buscar || `${c.nombre} ${c.contacto} ${c.documento}`.toLowerCase().includes(buscar.toLowerCase())),
  );

  return (
    <>
      <Barra titulo="Clientes">
        <div className="search" role="search">
          <Icono nombre="buscar" tamano={16} />
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar negocio, contacto o NIT" aria-label="Buscar cliente" />
        </div>
        <button className="btn pri" onClick={() => setAbierto(!abierto)}>
          {abierto ? 'Cerrar formulario' : <><Icono nombre="mas" tamano={16} /> Nuevo cliente</>}
        </button>
      </Barra>
      <div className="content">
        {abierto && (
          <form className="card" onSubmit={guardar}>
            <h3>Registrar cliente</h3>
            <div className="rejilla">
              <label className="field">NIT o cédula<input name="documento" value={form.documento} onChange={cambiar} placeholder="900123456-8 o 12345678" required /></label>
              <label className="field">Nombre del negocio<input name="nombre" value={form.nombre} onChange={cambiar} required /></label>
              <label className="field">Persona de contacto<input name="contacto" value={form.contacto} onChange={cambiar} required /></label>
              <label className="field">Teléfono<input name="telefono" value={form.telefono} onChange={cambiar} inputMode="numeric" placeholder="3101234567" required /></label>
              <label className="field">Dirección<input name="direccion" value={form.direccion} onChange={cambiar} required /></label>
              <label className="field">Municipio<input name="municipio" value={form.municipio} onChange={cambiar} required /></label>
              <label className="field">
                Zona de reparto
                <select name="zona" value={form.zona} onChange={cambiar}>
                  {ZONAS.map((z) => <option key={z}>{z}</option>)}
                </select>
              </label>
            </div>
            <p className="note" style={{ margin: '12px 0' }}>Los datos se tratan según la Ley 1581 de 2012 de protección de datos personales.</p>
            <button className="btn pri">Guardar cliente</button>
          </form>
        )}

        <div className="filters">
          <select value={zona} onChange={(e) => setZona(e.target.value)} aria-label="Zona">
            <option value="">Zona: todas</option>
            {ZONAS.map((z) => <option key={z}>{z}</option>)}
          </select>
          <span className="note">{visibles.length} clientes</span>
        </div>
        <Mensaje tipo={aviso.tipo}>{aviso.texto}</Mensaje>
        <Mensaje>{error}</Mensaje>
        {cargando && <Cargando />}
        {clientes && (
          <div className="card flush">
            <div className="tabla-scroll">
              <table>
                <thead>
                  <tr><th>Negocio</th><th>Documento</th><th>Contacto</th><th>Teléfono</th><th>Dirección</th><th>Municipio</th><th>Zona</th></tr>
                </thead>
                <tbody>
                  {visibles.map((c) => (
                    <tr key={c.id}>
                      <td><b>{c.nombre}</b></td>
                      <td>{c.documento}</td>
                      <td>{c.contacto}</td>
                      <td>{c.telefono}</td>
                      <td>{c.direccion}</td>
                      <td>{c.municipio}</td>
                      <td><span className="chip info">{c.zona}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibles.length === 0 && <p className="vacio">Ningún cliente coincide con la búsqueda.</p>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
