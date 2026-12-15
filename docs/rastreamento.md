# Rastreamento de contatos (WhatsApp, telefone e formulário)

Atualizado em 15/12/2026, branch `fix/auditoria-jhoni-2026-12`.

## O problema que isto resolve

A auditoria de 12/2026 apontou que quase todos os leads aparecem no GA4 na página "/".

**Fato, conferido no código:** até esta branch, só três botões mandavam evento ao dataLayer:

- o cabeçalho (só aparece no computador);
- a barra de baixo do celular;
- o botão flutuante de WhatsApp.

Os dois últimos só aparecem em quatro lugares:

- na home (`app/page.tsx`);
- em `/sobre/*`;
- em `/politica-de-privacidade`.

Os links de WhatsApp e telefone no meio das landing pages e das páginas de unidade não mandavam nada.

**Indício:** é a causa mais provável da concentração em "/". O page_view do GA4 já registrava a URL certa, como mostrou um teste no ar em 15/12/2026.

## O que o site manda agora para o dataLayer

| Evento | Quando | Parâmetros |
|---|---|---|
| `click_whatsapp` | WhatsApp no cabeçalho, barra do celular ou botão flutuante | `pagina`, `unidade`, `local_botao`, `button_location` |
| `click_tel` | telefone no cabeçalho ou na barra do celular | `pagina`, `unidade`, `local_botao`, `button_location` |
| `click_whatsapp_conteudo` | **novo**: WhatsApp em qualquer outro lugar do site | `pagina`, `unidade`, `local_botao` |
| `click_tel_conteudo` | **novo**: telefone em qualquer outro lugar do site | `pagina`, `unidade`, `local_botao` |

Significado de cada parâmetro:

- **`pagina`** é o `location.pathname` no momento do clique.
- **`unidade`** recebe um destes valores: `luciana-de-abreu`, `barao-santo-angelo`, `passo-dareia`, `moinhos-de-vento` ou `geral`. Ele é deduzido em `lib/rastreio.ts`:
  - **pelo caminho da página:** páginas de unidade e de bairro;
  - **pelo número de telefone:** (51) 3376-9462 é Passo d'Areia; (51) 2797-0901 é Moinhos, número que as duas unidades de lá dividem.
- **Limite:** o WhatsApp é um número só para as três unidades. Por isso, fora de página de unidade ou de bairro, um clique no WhatsApp vira `geral`. Medir a unidade de um lead de WhatsApp vindo da home não é possível com o site como está.

Código:

- `lib/rastreio.ts`: as regras de página e unidade, e a função `registrarContato`;
- `components/analytics/RastreioDeCliques.tsx`: o ouvinte de cliques do site todo;
- `components/layout/Header.tsx`, `components/ui/MobileBottomBar.tsx` e `components/ui/WhatsAppButton.tsx`: os três botões que já eram medidos.

## Por que nomes novos (`*_conteudo`) e não reaproveitar `click_whatsapp`

No container `GTM-PKQPWT23` (lido do gtm.js público em 15/12/2026), `click_whatsapp` e `click_tel` disparam duas coisas ao mesmo tempo:

- o evento do GA4;
- uma conversão do Google Ads.

Se os cliques do conteúdo usassem os mesmos nomes, a contagem de conversões das campanhas mudaria da noite para o dia. Essa decisão é de quem cuida do Google Ads (Capta Hub), não do site.

## O que falta fazer no GTM (ninguém fez ainda)

O GTM não é alterado por esta branch. Para os dados aparecerem no GA4, alguém com acesso ao container precisa fazer quatro coisas:

1. **Criar 3 variáveis** do tipo "Variável da camada de dados": `pagina`, `unidade` e `local_botao`.
2. **Nas tags GA4 de `click_whatsapp` e `click_telefone`, adicionar os parâmetros de evento** `pagina`, `unidade` e `local_botao`. Hoje essas tags não mandam parâmetro nenhum.
3. **Criar 2 acionadores de evento personalizado**, `click_whatsapp_conteudo` e `click_tel_conteudo`. Ligar cada um a uma tag de evento GA4 com os mesmos 3 parâmetros. O nome do evento no GA4 pode continuar `click_whatsapp` / `click_telefone` para somar nos relatórios atuais, porque o GA4 não aciona o Ads.
4. **No GA4, registrar `pagina`, `unidade` e `local_botao` como dimensões personalizadas**, com escopo de evento. Sem isso eles não aparecem nos relatórios.

**Não ligar `*_conteudo` às tags de conversão do Ads** sem combinar com a Capta Hub.

## Formulário: origem do lead

`lib/origem-lead.ts` guarda na `sessionStorage` a origem da primeira página da visita:

- `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` e `utm_content`;
- `gclid`, `gbraid` e `wbraid`;
- a página de entrada.

Os três formulários mandam esses dados no campo `origem`, junto com a página do formulário:

- `components/contato/ContactForm.tsx`;
- `components/forms/ContactForm.tsx`;
- `components/forms/ServiceContactForm.tsx`.

O que `app/api/contact/route.ts` faz com eles:

- valida tudo como opcional, até 200 caracteres;
- salva no Netlify Blobs (`leads`);
- mostra no e-mail do lead.

Detalhes que valem saber:

- **Por que sessionStorage:** os parâmetros só existem no endereço da primeira página. Quando a pessoa chega ao formulário, eles já sumiram.
- **Duração:** a sessionStorage dura só enquanto a aba está aberta. Lead que volta outro dia chega sem origem.
- **Mais de uma chegada por anúncio na mesma aba:** vale a mais recente.

## Pontos de atenção em /obrigado (não mudados nesta branch)

`components/sections/ObrigadoContentClient.tsx` manda `form_submit_success` ao abrir a página. Esse evento dispara o GA4 `generate_lead` e uma conversão do Ads. Três coisas valem saber:

- **Fato:** o evento sai na hora em que /obrigado carrega. Recarregar a página ou abrir o endereço direto conta um lead a mais.
- **Fato:** como o evento sai em /obrigado, o GA4 não sabe de que página veio o formulário. A página agora chega no e-mail e no Blobs (`origem.pagina_formulario`), não no GA4.
- **Fato:** o código lê `?nome=` e manda `contact_name`, mas nenhum formulário passa `nome` na URL hoje. O valor sai sempre `unknown`. Não colocar o nome ali, porque nome de pessoa em analytics vai contra as regras do Google e da LGPD.

Também tem uma chamada `gtag('event','conversion')` com `send_to: 'AW-CONVERSION_ID/CONVERSION_LABEL'`, texto de exemplo nunca preenchido. Ela não conta nada, porque a conversão real sai pelo GTM.

Mexer nisso muda a contagem de conversões do Ads. Por isso fica para combinar com a Capta Hub.
