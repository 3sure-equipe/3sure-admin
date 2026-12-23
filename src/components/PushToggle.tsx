import { useEffect, useState } from 'react'
import { Bell, BellOff, BellRing, Mail } from 'lucide-react'
import { Modal, useRun } from './ui'
import { DEMO_MODE } from '../lib/supabase'
import { currentSubscription, disablePush, enablePush, isIOS, isStandalone, pushSupported, sendEmailTest, sendTest } from '../lib/push'

/** Botão do menu: ativa as notificações neste celular/computador. */
export function PushToggle() {
  const [open, setOpen] = useState(false)
  const [on, setOn] = useState(false)
  const [busy, setBusy] = useState(false)
  const run = useRun()

  useEffect(() => {
    currentSubscription().then((s) => setOn(!!s)).catch(() => {})
  }, [open])

  const iosNeedsInstall = isIOS() && !isStandalone()

  return (
    <>
      <button className="btn icon ghost" title="Lembretes: celular e e-mail" onClick={() => setOpen(true)}>
        {on ? <BellRing size={17} /> : <Bell size={17} />}
      </button>
      {open && (
        <Modal title="Lembretes diários" onClose={() => setOpen(false)}>
          <div className="stack" style={{ gap: 14 }}>
            <p className="text-2" style={{ margin: 0 }}>
              Todo dia às <b>7h</b> chega no celular o resumo do seu dia: tarefas de hoje e atrasadas, quem retornar, cobranças e o que vem na semana. Também avisa na hora quando outro sócio registra uma venda, cliente, tarefa ou pré-venda.
            </p>

            {DEMO_MODE ? (
              <div className="alert info small">Indisponível no modo demonstração.</div>
            ) : iosNeedsInstall ? (
              <div className="alert info small">
                <b>No iPhone, primeiro instale o painel:</b>
                <br />1. Abra este site no <b>Safari</b>.
                <br />2. Toque em <b>Compartilhar</b> (quadrado com seta) → <b>Adicionar à Tela de Início</b>.
                <br />3. Abra o ícone <b>3Sure</b> que apareceu na tela e volte aqui no sininho.
              </div>
            ) : !pushSupported() ? (
              <div className="alert info small">Este navegador não aceita notificações. No Android use o Chrome; no iPhone, o Safari (com o painel na Tela de Início).</div>
            ) : on ? (
              <>
                <div className="alert info small">
                  <BellRing size={14} style={{ verticalAlign: -2 }} /> Ativado neste aparelho.
                </div>
                <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn primary" disabled={busy} onClick={async () => { setBusy(true); await run(sendTest, 'Teste enviado — deve chegar em alguns segundos'); setBusy(false) }}>
                    Enviar teste
                  </button>
                  <button className="btn" disabled={busy} onClick={async () => { setBusy(true); if (await run(disablePush, 'Notificações desativadas neste aparelho')) setOn(false); setBusy(false) }}>
                    <BellOff size={16} /> Desativar
                  </button>
                </div>
              </>
            ) : (
              <button
                className="btn primary"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  if (await run(enablePush, 'Notificações ativadas!')) {
                    setOn(true)
                    run(sendTest).catch(() => {})
                  }
                  setBusy(false)
                }}
              >
                <Bell size={16} /> Ativar neste celular
              </button>
            )}
            <div className="small muted">Cada sócio ativa no próprio celular, entrando com o próprio login. Dá para ativar em mais de um aparelho.</div>

            <div className="stack" style={{ gap: 10, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div style={{ fontWeight: 700 }}>
                <Mail size={16} style={{ verticalAlign: -3 }} /> E-mail diário
              </div>
              <p className="text-2" style={{ margin: 0 }}>
                Todo dia às <b>7h</b> cada sócio recebe no e-mail: demandas <b>atrasadas, de hoje e de amanhã</b>, as <b>ideias com lembrete</b> para o dia e as <b>ideias aprovadas ou fixadas</b> para pôr em prática. Não precisa ativar — chega para os 3.
              </p>
              {!DEMO_MODE && (
                <div>
                  <button className="btn" disabled={busy} onClick={async () => { setBusy(true); await run(sendEmailTest, 'E-mail de teste enviado — confira sua caixa de entrada em 1 minuto'); setBusy(false) }}>
                    <Mail size={16} /> Enviar e-mail de teste para mim
                  </button>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
