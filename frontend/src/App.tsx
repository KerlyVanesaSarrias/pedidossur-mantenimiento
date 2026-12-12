import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.tsx';
import MovilLayout from './components/MovilLayout.tsx';
import RutaPrivada from './components/RutaPrivada.tsx';
import Clientes from './pages/Clientes.tsx';
import DetallePedido from './pages/DetallePedido.tsx';
import Despachos from './pages/Despachos.tsx';
import Inicio from './pages/Inicio.tsx';
import Inventario from './pages/Inventario.tsx';
import Login from './pages/Login.tsx';
import NoEncontrada from './pages/NoEncontrada.tsx';
import NuevoPedido from './pages/NuevoPedido.tsx';
import Pedidos from './pages/Pedidos.tsx';
import Presentacion from './pages/Presentacion.tsx';
import Reportes from './pages/Reportes.tsx';
import Catalogo from './pages/movil/Catalogo.tsx';
import PedidoEnviado from './pages/movil/PedidoEnviado.tsx';
import Perfil from './pages/movil/Perfil.tsx';
import RutaDelDia from './pages/movil/RutaDelDia.tsx';
import TomarPedido from './pages/movil/TomarPedido.tsx';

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
