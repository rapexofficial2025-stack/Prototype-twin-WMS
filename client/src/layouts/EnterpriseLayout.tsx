import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/navigation/Sidebar'
import { TopBar } from '@/components/navigation/TopBar'

export function EnterpriseLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('frost-wms-theme') !== 'light')

  useEffect(() => {
    localStorage.setItem('frost-wms-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  return <div className="min-h-screen bg-slate-950" data-theme={darkMode ? 'dark' : 'light'}>
    <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
    <main className={`app-main min-h-screen transition-[margin] duration-300 ${collapsed ? 'ml-[76px]' : 'ml-64'}`}>
      <TopBar darkMode={darkMode} onToggleTheme={() => setDarkMode((value) => !value)} />
      <div className="app-content mx-auto max-w-[1800px] p-6 lg:p-8"><Outlet /></div>
    </main>
  </div>
}
