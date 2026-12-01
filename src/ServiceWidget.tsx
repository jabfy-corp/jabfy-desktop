import { useEffect, useState } from 'react'

const POLL_MS = 5000

interface Service {
  label: string
  detail: string
  probe: () => Promise<boolean>
}

type ServiceState = 'online' | 'offline' | 'unknown'

interface ServicesWidgetProps {
  services: Service[]
}

export function ServicesWidget({ services }: ServicesWidgetProps) {
  const [states, setStates] = useState<ServiceState[]>(() => services.map(() => 'unknown'))

  useEffect(() => {
    let cancelled = false
    const check = async () => {
      const results = await Promise.all(
        services.map(async (service): Promise<ServiceState> => {
          try {
            return (await service.probe()) ? 'online' : 'offline'
          } catch {
            return 'offline'
          }
        })
      )
      if (!cancelled) setStates(results)
    }
    check()
    const interval = window.setInterval(check, POLL_MS)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [services])

  return (
    <div className="services-widget">
      {services.map((service, index) => {
        const state = states[index]
        return (
          <div
            key={service.label}
            className={`service-entry ${state}`}
            title={`${service.label}: ${service.detail}`}
          >
            <span className="service-label">{service.label}</span>
            <span className={`service-dot ${state}`} />
          </div>
        )
      })}
    </div>
  )
}

export function EmptyWidget() {
  return (
    <div className="empty-widget" aria-hidden="true">
      <span className="empty-widget-text">empty</span>
    </div>
  )
}
