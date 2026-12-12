import { useState, type FormEvent } from 'react';
import { mensajeDeError } from '../api/http.ts';
import { clientesApi } from '../api/servicios.ts';
import Icono from '../components/Icono.tsx';
import Modal from '../components/Modal.tsx';
import { Barra, Cargando, Mensaje, diaDe, exportarCsv } from '../components/comunes.tsx';
import { useApi } from '../hooks/useApi.ts';
import type { Aviso, CambioCampo, Cliente, DatosCliente } from '../types/modelos.ts';

const ZONAS = ['Norte', 'Centro', 'Sur', 'Oriente', 'Municipios'];
const VACIO: DatosCliente = { documento: '', nombre: '', contacto: '', telefono: '', direccion: '', municipio: 'Neiva', zona: 'Norte' };

export default function Clientes() {
  const { datos: clientes, cargando, error, setDatos } = useApi(clientesApi.listar);
  const [form, setForm] = useState(VACIO);
  const [abierto, setAbierto] = useState(false);
  const [buscar, setBuscar] = useState('');
  const [zona, setZona] = useState('');
  const [aviso, setAviso] = useState<Aviso>({ tipo: 'ok', texto: '' });
  // HU-03: cliente que se está editando (null = ventana cerrada)
  const [edicion, setEdicion] = useState<(Cliente & { error: string }) | null>(null);

  const cambiar = (e: CambioCampo) => setForm({ ...form, [e.target.name]: e.target.value });

  async function guardar(e: FormEvent) {
    e.preventDefault();
    try {
      const nuevo = await clientesApi.crear(form);
      // En vez de pedir la lista otra vez, agrego el cliente nuevo al estado local.
      // Si la lista no había cargado (clientes = null), antes esto fallaba con "clientes is not iterable".
      setDatos([...(clientes ?? []), nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setForm(VACIO);
      setAbierto(false);
      setAviso({ tipo: 'ok', texto: `Cliente ${nuevo.nombre} registrado` });
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  const cambiarEdicion = (e: CambioCampo) => setEdicion((actual) => actual && { ...actual, [e.target.name]: e.target.value, error: '' });

  async function guardarEdicion(e: FormEvent) {
    e.preventDefault();
    if (!edicion) return;
    const { id, error: _error, ...datos } = edicion;
    try {
      const actualizado = await clientesApi.actualizar(id, datos);
      setDatos((clientes ?? []).map((c) => (c.id === id ? actualizado : c)).sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setEdicion(null);
      setAviso({ tipo: 'ok', texto: `Cliente ${actualizado.nombre} actualizado` });
    } catch (err) {
      // El error se muestra dentro de la ventana y lo escrito no se pierde
      setEdicion((actual) => actual && { ...actual, error: mensajeDeError(err) });
    }
  }

  const visibles = (clientes ?? []).filter(
    (c) =>
      (!zona || c.zona === zona) &&
      (!buscar || `${c.nombre} ${c.contacto} ${c.documento}`.toLowerCase().includes(buscar.toLowerCase())),
  );

  // HU-04: exporta solo lo que se ve con la búsqueda y el filtro de zona
  function exportar() {
    exportarCsv(
      `clientes-${diaDe()}`,
      visibles.map((c) => ({
        Negocio: c.nombre,
        Documento: c.documento,
        Contacto: c.contacto,
        'Teléfono': c.telefono,
        'Dirección': c.direccion,
        Municipio: c.municipio,
        Zona: c.zona,
      })),
    );
  }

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
          <button className="btn" style={{ marginLeft: 'auto' }} onClick={exportar} disabled={!visibles.length}>
            <Icono nombre="descargar" tamano={16} /> Exportar
          </button>
        </div>
        <Mensaje tipo={aviso.tipo}>{aviso.texto}</Mensaje>
        <Mensaje>{error}</Mensaje>
        {cargando && <Cargando />}
        {clientes && (
          <div className="card flush">
            <div className="tabla-scroll">
              <table>
                <thead>
                  <tr><th>Negocio</th><th>Documento</th><th>Contacto</th><th>Teléfono</th><th>Dirección</th><th>Municipio</th><th>Zona</th><th></th></tr>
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
                      <td>
                        <button className="btn chico" onClick={() => setEdicion({ ...c, error: '' })} aria-label={`Editar ${c.nombre}`}>
                          Editar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibles.length === 0 && <p className="vacio">Ningún cliente coincide con la búsqueda.</p>}
            </div>
          </div>
        )}
      </div>

      {edicion && (
        <Modal titulo={`Editar · ${edicion.nombre}`} onCerrar={() => setEdicion(null)} ancho={560}>
          <form className="col" onSubmit={guardarEdicion}>
            <div className="rejilla">
              <label className="field">NIT o cédula<input name="documento" value={edicion.documento} onChange={cambiarEdicion} required /></label>
              <label className="field">Nombre del negocio<input name="nombre" value={edicion.nombre} onChange={cambiarEdicion} required /></label>
              <label className="field">Persona de contacto<input name="contacto" value={edicion.contacto} onChange={cambiarEdicion} required /></label>
              <label className="field">Teléfono<input name="telefono" value={edicion.telefono} onChange={cambiarEdicion} inputMode="numeric" required /></label>
              <label className="field">Dirección<input name="direccion" value={edicion.direccion} onChange={cambiarEdicion} required /></label>
              <label className="field">Municipio<input name="municipio" value={edicion.municipio} onChange={cambiarEdicion} required /></label>
              <label className="field">
                Zona de reparto
                <select name="zona" value={edicion.zona} onChange={cambiarEdicion}>
                  {ZONAS.map((z) => <option key={z}>{z}</option>)}
                </select>
              </label>
            </div>
            <Mensaje>{edicion.error}</Mensaje>
            <button className="btn pri big">Guardar cambios</button>
          </form>
        </Modal>
      )}
    </>
  );
}
