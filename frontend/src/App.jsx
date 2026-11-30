import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import MovilLayout from './components/MovilLayout.jsx';
import RutaPrivada from './components/RutaPrivada.jsx';
import Clientes from './pages/Clientes.jsx';
import DetallePedido from './pages/DetallePedido.jsx';
import Despachos from './pages/Despachos.jsx';
import Inicio from './pages/Inicio.jsx';
import Inventario from './pages/Inventario.jsx';
import Login from './pages/Login.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import NuevoPedido from './pages/NuevoPedido.jsx';
import Pedidos from './pages/Pedidos.jsx';
import Presentacion from './pages/Presentacion.jsx';
import Reportes from './pages/Reportes.jsx';
import Catalogo from './pages/movil/Catalogo.jsx';
import PedidoEnviado from './pages/movil/PedidoEnviado.jsx';
import Perfil from './pages/movil/Perfil.jsx';
import RutaDelDia from './pages/movil/RutaDelDia.jsx';
import TomarPedido from './pages/movil/TomarPedido.jsx';

export default function App() {
  return (
    <Routes>
      {/* Páginas públicas: la presentación del proyecto y el inicio de sesión */}
      <Route path="/" element={<Presentacion />} />
      <Route path="/login" element={<Login />} />

      {/* Todo lo que está dentro de RutaPrivada exige haber iniciado sesión */}
      <Route element={<RutaPrivada />}>
        {/* Versión de escritorio: menú lateral */}
        <Route element={<Layout />}>
          <Route path="/inicio" element={<Inicio />} />
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/pedidos/:id" element={<DetallePedido />} />
          <Route path="/inventario" element={<Inventario />} />
          <Route path="/clientes" element={<Clientes />} />
          {/* Estas rutas además están limitadas por rol */}
          <Route element={<RutaPrivada roles={['VENDEDOR', 'GERENTE']} />}>
            <Route path="/pedidos/nuevo" element={<NuevoPedido />} />
          </Route>
          <Route element={<RutaPrivada roles={['BODEGA', 'GERENTE']} />}>
            <Route path="/despachos" element={<Despachos />} />
          </Route>
          <Route element={<RutaPrivada roles={['GERENTE']} />}>
            <Route path="/reportes" element={<Reportes />} />
          </Route>
        </Route>

        {/* Versión móvil del vendedor: barra inferior con cuatro opciones */}
        <Route element={<RutaPrivada roles={['VENDEDOR', 'GERENTE']} />}>
          <Route path="/movil" element={<MovilLayout />}>
            <Route index element={<RutaDelDia />} />
            <Route path="pedido/:clienteId" element={<TomarPedido />} />
            <Route path="pedido" element={<TomarPedido />} />
            <Route path="enviado/:id" element={<PedidoEnviado />} />
            <Route path="catalogo" element={<Catalogo />} />
            <Route path="perfil" element={<Perfil />} />
          </Route>
        </Route>
      </Route>

      {/* Direcciones viejas que se mantienen por compatibilidad */}
      <Route path="/productos" element={<Navigate to="/inventario" replace />} />
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  );
}
