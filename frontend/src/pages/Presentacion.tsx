import { Link } from 'react-router-dom';
import Icono, { Logo, type NombreIcono } from '../components/Icono.tsx';
import { AUTORA, INSTITUCION, REPOSITORIO, VIDEO_URL, videoEmbebido } from '../config.ts';
import { useAuth } from '../context/AuthContext.tsx';

const PROBLEMAS = [
  { cifra: '3 canales', titulo: 'Pedidos dispersos', texto: 'Los pedidos llegan por teléfono, por WhatsApp o anotados a mano por los vendedores. Algunos se pierden antes de llegar a la bodega.' },
  { cifra: '1 vez al día', titulo: 'Inventario atrasado', texto: 'Las existencias se actualizan en la noche, así que durante el día se venden productos que ya no están en bodega.' },
  { cifra: '0 reportes', titulo: 'Gerencia a ciegas', texto: 'El gerente no sabe cuánto se vendió, qué zona compra más ni qué pedidos siguen pendientes sin llamar a alguien.' },
];

const MODULOS: { icono: NombreIcono; titulo: string; texto: string }[] = [
  { icono: 'pedidos', titulo: 'Pedidos', texto: 'Lista filtrable por estado, fecha, vendedor y zona; formulario de nuevo pedido y detalle con línea de tiempo.' },
  { icono: 'inventario', titulo: 'Inventario', texto: 'Disponible, reservado y mínimo de cada producto, alertas de stock bajo y registro de entradas y salidas.' },
  { icono: 'despachos', titulo: 'Despachos', texto: 'Asignación de pedidos a rutas con camión y conductor, avance de entregas y planilla para imprimir.' },
  { icono: 'reportes', titulo: 'Reportes', texto: 'Ventas por día, por zona, por producto, por cliente y por vendedor, con exportación a Excel.' },
  { icono: 'clientes', titulo: 'Clientes', texto: 'Directorio de tiendas, minimercados y restaurantes con su dirección y zona de reparto.' },
  { icono: 'movil', titulo: 'Móvil del vendedor', texto: 'Ruta del día, catálogo con existencias y toma de pedido con carrito, pensada para usar con el pulgar.' },
];

const USUARIOS = [
  { rol: 'Gerencia', quien: 'Consulta indicadores y reportes; puede hacer todo.', correo: 'gerente@pedidossur.co' },
  { rol: 'Vendedor', quien: 'Toma pedidos desde el celular y consulta el catálogo.', correo: 'vendedor@pedidossur.co' },
  { rol: 'Bodega', quien: 'Alista pedidos, arma las rutas y registra entradas y salidas.', correo: 'bodega@pedidossur.co' },
];

const PROCESO = [
  { titulo: 'Briefing', texto: 'Para quién es el sitio, qué necesita cada usuario y qué debe transmitir: orden, confianza y rapidez.' },
  { titulo: 'Contenidos', texto: 'Inventario de contenidos agrupado en ocho unidades; cada una terminó siendo una opción del menú.' },
  { titulo: 'Wireframes', texto: 'Once pantallas de baja fidelidad en HTML y Figma: ocho de escritorio y tres móviles.' },
  { titulo: 'Programación', texto: 'Interfaz en React con la misma guía de estilo y una API REST en NestJS documentada con Swagger.' },
  { titulo: 'Publicación', texto: 'Interfaz en Netlify y API en Render, ambos con planes gratuitos y despliegue desde GitHub.' },
];

const COLORES = [
  { nombre: 'Azul de acción', hex: '#2F6FDE', uso: 'Botones y opción activa' },
  { nombre: 'Naranja de alerta', hex: '#C2410C', uso: 'Stock bajo, pendientes' },
  { nombre: 'Verde de éxito', hex: '#15803D', uso: 'Entregado, confirmado' },
  { nombre: 'Tinta', hex: '#1F2328', uso: 'Texto principal' },
  { nombre: 'Fondo', hex: '#F6F7F8', uso: 'Fondo de pantallas' },
];

export default function Presentacion() {
  const { usuario } = useAuth();
  const entrar = usuario ? '/inicio' : '/login';
  const video = videoEmbebido(VIDEO_URL);

  return (
    <div className="landing">
      <header className="l-nav">
        <div className="contenedor">
          <Link to="/" className="logo" style={{ margin: 0 }}>
            <Logo />
            PedidosSur
          </Link>
          <nav aria-label="Secciones">
            <a href="#problema">El problema</a>
            <a href="#modulos">Qué hace</a>
            <a href="#diseno">Diseño</a>
            <a href="#video">Video</a>
          </nav>
          <Link className="btn pri" to={entrar}>
            {usuario ? 'Ir a la aplicación' : 'Entrar'}
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="contenedor">
          <div>
            <span className="etiqueta">Distribuidora Surcolombiana de Alimentos · Neiva</span>
            <h1>
              Pedidos, inventario y despachos <span>en un solo lugar</span>
            </h1>
            <p>
              PedidosSur es la aplicación web con la que la distribuidora toma los pedidos de sus 180 clientes, sabe en todo momento qué hay en bodega, organiza las rutas
              de entrega y ve cómo van las ventas. Hay una versión de escritorio para la oficina y la bodega, y una móvil para los vendedores en la calle.
            </p>
            <div className="ctas">
              <Link className="btn pri" to={entrar}>
                Probar la aplicación
              </Link>
              <a className="btn" href="#video">
                <Icono nombre="video" /> Ver la demostración
              </a>
            </div>
          </div>
          <figure className="captura" style={{ margin: 0 }}>
            <div className="barra-nav"><i /><i /><i /></div>
            <img src="/img/inicio.png" alt="Pantalla de inicio de PedidosSur con indicadores del día, últimos pedidos y alertas de stock" style={{ width: '100%', display: 'block' }} />
          </figure>
        </div>
      </section>

      <section className="seccion" id="problema">
        <div className="contenedor">
          <div className="titulo">
            <small>El problema</small>
            <h2>Una distribuidora que crece con libreta y WhatsApp</h2>
            <p>
              La distribuidora (un caso de estudio) vende abarrotes y productos de aseo a tenderos, minimercados y restaurantes de Neiva y los municipios cercanos. Tiene unas 600 referencias y estos son los
              tres problemas que PedidosSur busca resolver.
            </p>
          </div>
          <div className="grilla g3">
            {PROBLEMAS.map((p) => (
              <article className="tarjeta-l" key={p.titulo}>
                <span className="cifra">{p.cifra}</span>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion gris" id="modulos">
        <div className="contenedor">
          <div className="titulo">
            <small>Qué hace</small>
            <h2>Seis módulos, uno por cada tarea del día</h2>
            <p>El objetivo es que ningún pedido se pierda y que la oficina, la bodega y los vendedores vean el mismo inventario en tiempo real.</p>
          </div>
          <div className="grilla g3">
            {MODULOS.map((m) => (
              <article className="tarjeta-l" key={m.titulo}>
                <span className="ico"><Icono nombre={m.icono} tamano={20} /></span>
                <h3>{m.titulo}</h3>
                <p>{m.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion">
        <div className="contenedor">
          <div className="grilla g2" style={{ alignItems: 'center', gap: 40 }}>
            <div>
              <div className="titulo" style={{ marginBottom: 20 }}>
                <small>Versión móvil</small>
                <h2>El vendedor toma el pedido desde la tienda</h2>
                <p>
                  Los vendedores usan celulares Android de gama media y muchas veces con señal débil. Por eso la versión móvil tiene una sola columna, botones de 48 px para el pulgar y una barra
                  fija con el total del pedido, como en las apps de domicilios que ya conocen.
                </p>
              </div>
              <ul className="historial" style={{ fontSize: 14 }}>
                <li><span className="chip ok">1</span><span><b>Ruta del día</b>Los clientes de su zona, con quién falta por visitar.</span></li>
                <li><span className="chip ok">2</span><span><b>Toma del pedido</b>Catálogo con existencias; lo agotado no se puede pedir.</span></li>
                <li><span className="chip ok">3</span><span><b>Pedido enviado</b>El inventario queda reservado y la bodega lo ve de inmediato.</span></li>
              </ul>
            </div>
            <figure style={{ margin: 0, display: 'flex', justifyContent: 'center' }}>
              <img src="/img/movil.png" alt="Pantalla de toma de pedido en el celular" style={{ width: 280, borderRadius: 24, border: '8px solid var(--ink)', boxShadow: '0 20px 50px -20px rgba(0,0,0,.4)' }} />
            </figure>
          </div>
        </div>
      </section>

      <section className="seccion gris" id="diseno">
        <div className="contenedor">
          <div className="titulo">
            <small>Del wireframe al sitio</small>
            <h2>Cómo se construyó</h2>
            <p>El sitio salió del briefing y los wireframes de la Actividad 2. La estructura, los colores y la tipografía se mantuvieron al pasar a código.</p>
          </div>
          <ol className="proceso">
            {PROCESO.map((p) => (
              <li key={p.titulo}>
                <h4>{p.titulo}</h4>
                <p>{p.texto}</p>
              </li>
            ))}
          </ol>

          <div className="grilla g2" style={{ marginTop: 40, gap: 24 }}>
            <article className="tarjeta-l">
              <h3>Colores con una función</h3>
              <p>La base es de grises y el color solo aparece donde comunica algo, para que una alerta se note de inmediato.</p>
              <div className="paleta">
                {COLORES.map((c) => (
                  <div key={c.hex}>
                    <i style={{ background: c.hex }} />
                    <span><b>{c.nombre}</b>{c.hex} · {c.uso}</span>
                  </div>
                ))}
              </div>
            </article>
            <article className="tarjeta-l">
              <h3>Una sola tipografía: Roboto</h3>
              <p>Sin serifa, porque se lee mejor en pantalla y en los tamaños pequeños de las tablas. La jerarquía se marca con tamaño y grosor.</p>
              <div className="tipos">
                <div><span style={{ fontSize: 26, fontWeight: 700 }}>$18,4 M</span><small>Indicadores · 26 px bold</small></div>
                <div><span style={{ fontSize: 20, fontWeight: 600 }}>Título de pantalla</span><small>20 px semibold</small></div>
                <div><span style={{ fontSize: 15, fontWeight: 600 }}>Título de tarjeta</span><small>15 px semibold</small></div>
                <div><span style={{ fontSize: 14 }}>Texto de las tablas y formularios</span><small>14 px regular</small></div>
                <div><span style={{ fontSize: 12, color: 'var(--mid)' }}>Información secundaria</span><small>12 px gris</small></div>
              </div>
            </article>
          </div>

          <div className="tarjeta-l" style={{ marginTop: 24 }}>
            <h3>Tecnologías</h3>
            <div className="pila">
              {['HTML5', 'CSS3 (variables, Grid y Flexbox)', 'JavaScript', 'React 19', 'React Router', 'Vite', 'Axios', 'NestJS', 'TypeORM', 'PostgreSQL / SQLite', 'Swagger (OpenAPI)', 'JWT', 'Netlify', 'Render', 'GitHub'].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="seccion" id="video">
        <div className="contenedor">
          <div className="titulo">
            <small>Demostración</small>
            <h2>Video: así se creó PedidosSur</h2>
            <p>Recorrido por el sitio y explicación de cómo se programó: de los wireframes al código y a la publicación en el hosting gratuito.</p>
          </div>
          {video ? (
            <iframe className="video" src={video} title="Video de demostración de PedidosSur" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" />
          ) : (
            <div className="video-vacio">
              <Icono nombre="video" tamano={40} />
              <b>El video de la demostración se publicará aquí</b>
              <span className="note">Mientras tanto puedes recorrer la aplicación con los usuarios de prueba.</span>
            </div>
          )}
        </div>
      </section>

      <section className="seccion gris">
        <div className="contenedor">
          <div className="titulo">
            <small>Pruébalo</small>
            <h2>Usuarios de prueba</h2>
            <p>
              Todos usan la contraseña <b>Sur2026*</b>. Los datos son de ejemplo y se reinician cada vez que el servidor se reinicia. La primera carga puede tardar unos segundos porque el
              servidor gratuito se duerme cuando nadie lo usa.
            </p>
          </div>
          <div className="grilla g3">
            {USUARIOS.map((u) => (
              <article className="tarjeta-l" key={u.rol}>
                <span className="ico"><Icono nombre="perfil" tamano={20} /></span>
                <h3>{u.rol}</h3>
                <p>{u.quien}</p>
                <code style={{ fontSize: 13 }}>{u.correo}</code>
              </article>
            ))}
          </div>
          <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link className="btn pri" to={entrar} style={{ height: 46, padding: '0 22px' }}>
              Entrar a PedidosSur
            </Link>
            <a className="btn" href={REPOSITORIO} target="_blank" rel="noreferrer" style={{ height: 46 }}>
              <Icono nombre="codigo" /> Ver el código en GitHub
            </a>
          </div>
        </div>
      </section>

      <footer className="l-pie">
        <div className="contenedor">
          <span>
            <b>PedidosSur</b> · Proyecto académico de {AUTORA} · {INSTITUCION}, {new Date().getFullYear()}
          </span>
          <span>
            Electiva I: Diseño de Aplicaciones Web · Desarrollo de Aplicaciones Web · <a href={REPOSITORIO} target="_blank" rel="noreferrer">Código fuente</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
