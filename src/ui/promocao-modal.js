// Modal de promoção de peão
import { t } from '../i18n.js';

export class PromocaoModal {
  constructor(container, onEscolha) {
    this.container = container;
    this.onEscolha = onEscolha;
    this.cor = 'w';
    this.origem = '';
    this.destino = '';
    this.#criarModal();
  }

  #criarModal() {
    this.modal = document.createElement('div');
    this.modal.className = 'promocao-modal oculto';
    this.modal.setAttribute('role', 'dialog');
    this.modal.setAttribute('aria-label', 'Promoção de peão');
    this.modal.innerHTML = `
      <div class="promocao-conteudo">
        <p class="promocao-titulo" id="promocao-titulo"></p>
        <div class="promocao-opcoes" id="promocao-opcoes"></div>
      </div>
    `;
    this.container.appendChild(this.modal);
    this.tituloEl = this.modal.querySelector('#promocao-titulo');
    this.opcoesEl = this.modal.querySelector('#promocao-opcoes');
  }

  mostrar(origem, destino, cor, callback = null) {
    this.origem = origem;
    this.destino = destino;
    this.cor = cor;
    this.onEscolhaAtual = callback;
    if (this.tituloEl) this.tituloEl.textContent = t('promocaoTitulo');
    this.#renderizarOpcoes();
    this.modal.classList.remove('oculto');
    this.modal.classList.add('visivel');
    setTimeout(() => this.opcoesEl.querySelector('button')?.focus(), 0);
  }

  esconder() {
    this.modal.classList.remove('visivel');
    this.modal.classList.add('oculto');
  }

  #renderizarOpcoes() {
    const pecas = ['q', 'r', 'b', 'n'];
    const nomes = {
      q: t('pecaDama'),
      r: t('pecaTorre'),
      b: t('pecaBispo'),
      n: t('pecaCavalo')
    };
    const preenchimento = this.cor === 'w' ? '#fff' : '#222';
    const svgs = {
      q: `<svg viewBox="0 0 45 45"><path fill="${preenchimento}" stroke="#000" stroke-width="1.5" d="M22.5 5c-2 0-3.5 1.5-4 3.5 0 0-1 3 0 5 1 2 3 3.5 5 3.5s4-1.5 5-3.5c1-2 0-5 0-5-0.5-2-2-3.5-4-3.5zM12 25c0-3 2-5 5-5h11c3 0 5 2 5 5v5H12v-5z"/></svg>`,
      r: `<svg viewBox="0 0 45 45"><path fill="${preenchimento}" stroke="#000" stroke-width="1.5" d="M10 15h25v25H10v-25zm0 5v20h25v-20H10zm5 5h5v10H15v-10zm15 0h5v10H30v-10z"/></svg>`,
      b: `<svg viewBox="0 0 45 45"><path fill="${preenchimento}" stroke="#000" stroke-width="1.5" d="M22.5 5c-3 0-5 2-6 5 0 0 1 4 6 9 5-5 6-9 6-9 1-3 3-5 6-5h0zM15 30h15v5H15v-5z"/></svg>`,
      n: `<svg viewBox="0 0 45 45"><path fill="${preenchimento}" stroke="#000" stroke-width="1.5" d="M30 35H15c0-3 2-5 5-5h5c0-5 3-8 7-9l3-3c2-2 4-3 7-3h5c3 0 5 1 7 3l3 3c4 1 7 4 7 9h5c3 0 5 2 5 5z"/></svg>`
    };

    this.opcoesEl.innerHTML = pecas.map((peca) => `
      <button type="button" class="promocao-btn" data-peca="${peca}" aria-label="${nomes[peca]}">
        ${svgs[peca]}
        <span>${nomes[peca]}</span>
      </button>
    `).join('');

    this.opcoesEl.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.esconder();
        const escolha = btn.dataset.peca;
        const callback = this.onEscolhaAtual;
        this.onEscolhaAtual = null;
        if (callback) callback(escolha);
        else this.onEscolha?.(escolha);
      });
      btn.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          btn.click();
        } else if (event.key === 'Escape') {
          this.esconder();
          this.onEscolhaAtual = null;
          this.onEscolha?.(null);
        }
      });
    });
  }
}
