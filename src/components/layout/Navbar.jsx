import { AppBar, Toolbar, Typography, Button, Box, Avatar, Divider, Tooltip } from '@mui/material'
import BuildIcon from '@mui/icons-material/Build'
import LogoutIcon from '@mui/icons-material/Logout'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const ROL_CONFIG = {
  1: { label: 'Admin',     color: '#f59e0b', bg: '#fffbeb' },
  2: { label: 'Encargado', color: '#22c55e', bg: '#f0fdf4' },
  3: { label: 'Atención',  color: '#3b82f6', bg: '#eff6ff' },
  4: { label: 'Técnico',   color: '#8b5cf6', bg: '#f5f3ff' },
}

const NavLink = ({ label, active, onClick }) => (
  <Box
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onClick()}
    sx={{
      px: 1.5, py: 0.6,
      borderRadius: 2,
      cursor: 'pointer',
      fontSize: '0.8rem',
      fontWeight: 600,
      color: active ? '#f1f5f9' : '#64748b',
      backgroundColor: active ? 'rgba(255,255,255,0.08)' : 'transparent',
      transition: 'color 0.15s, background-color 0.15s',
      userSelect: 'none',
      '&:hover': {
        color: active ? '#f1f5f9' : '#cbd5e1',
        backgroundColor: active ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.05)',
      },
    }}
  >
    {label}
  </Box>
)

const Navbar = () => {
  const { usuario, cerrarSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const rol = ROL_CONFIG[usuario?.rol] ?? ROL_CONFIG[3]
  const iniciales = usuario?.user
    ? usuario.user.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()
    : '?'
  const esAdminOEncargado = usuario?.rol === 1 || usuario?.rol === 2

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        zIndex: 1201,
      }}
    >
      <Toolbar sx={{ minHeight: 68, gap: 2, px: { xs: 2, sm: 4 } }}>

        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{
            width: 40, height: 40, borderRadius: 2.5, flexShrink: 0,
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(59,130,246,0.4)',
          }}>
            <BuildIcon sx={{ fontSize: 20, color: '#fff' }} />
          </Box>
          <Box>
            <Typography sx={{
              color: '#f1f5f9', fontWeight: 800, lineHeight: 1.15,
              letterSpacing: '-0.025em', fontSize: '1.05rem',
            }}>
              Punto Cell
            </Typography>
            <Typography sx={{ color: '#475569', fontSize: '0.7rem', lineHeight: 1, fontWeight: 500 }}>
              Sistema de Reparaciones
            </Typography>
          </Box>
        </Box>

        {/* Separator */}
        <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 1.5 }} />

        {/* Nav links */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
          <NavLink
            label="Gestión de Órdenes"
            active={location.pathname === '/'}
            onClick={() => navigate('/')}
          />
          {esAdminOEncargado && (
            <NavLink
              label="Dashboard"
              active={location.pathname === '/app/dashboard'}
              onClick={() => navigate('/app/dashboard')}
            />
          )}
        </Box>

        <Box sx={{ flex: 1 }} />

        {/* User zone */}
        {usuario && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Rol badge */}
            <Box sx={{
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
              gap: 0.75,
              px: 1.5, py: 0.6,
              borderRadius: 6,
              backgroundColor: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}>
              <Box sx={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: rol.color, flexShrink: 0 }} />
              <Typography sx={{ color: '#94a3b8', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.04em' }}>
                {rol.label}
              </Typography>
            </Box>

            {/* Name */}
            <Typography sx={{ color: '#cbd5e1', fontSize: '0.85rem', fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
              {usuario.user}
            </Typography>

            {/* Avatar */}
            <Tooltip title={`${usuario.user} · ${rol.label}`}>
              <Avatar sx={{
                width: 36, height: 36, fontSize: '0.8rem', fontWeight: 800, cursor: 'default',
                background: `linear-gradient(135deg, ${rol.color}bb, ${rol.color})`,
                border: '2px solid rgba(255,255,255,0.14)',
                letterSpacing: '-0.01em',
              }}>
                {iniciales}
              </Avatar>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.07)', mx: 0.25 }} />

            {/* Logout */}
            <Tooltip title="Cerrar sesión">
              <Button
                size="small"
                onClick={cerrarSesion}
                startIcon={<LogoutIcon sx={{ fontSize: '15px !important' }} />}
                sx={{
                  color: '#64748b', borderRadius: 2, px: 1.5, py: 0.75,
                  fontSize: '0.78rem', fontWeight: 600, minWidth: 0,
                  '&:hover': { color: '#e2e8f0', backgroundColor: 'rgba(255,255,255,0.07)' },
                }}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Salir</Box>
              </Button>
            </Tooltip>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  )
}

export default Navbar
