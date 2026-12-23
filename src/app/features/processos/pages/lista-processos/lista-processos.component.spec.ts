import { ListaProcessosComponent } from './lista-processos.component';

describe('Persistência das larguras do grid de processos', () => {
  const chave = 'atlas:processos:larguras:v1';
  let memoria: Map<string, string>;

  function criarGrade(): ListaProcessosComponent {
    return new ListaProcessosComponent(
      jasmine.createSpyObj('ProcessosService', ['listar']),
      jasmine.createSpyObj('HistoricoProcessoService', ['registrar']),
      jasmine.createSpyObj('ImportadoresService', ['listar']),
      jasmine.createSpyObj('Router', ['navigate']),
    );
  }

  beforeEach(() => {
    memoria = new Map();
    spyOn(Storage.prototype, 'getItem').and.callFake((nome) => memoria.get(nome) ?? null);
    spyOn(Storage.prototype, 'setItem').and.callFake((nome, valor) => {
      memoria.set(nome, valor);
    });
  });

  it('grava ao soltar a divisória e restaura também o ajuste pelo teclado', () => {
    const grade = criarGrade();
    const linha = document.createElement('tr');
    grade.largurasColunas = [48, ...grade.colunas.map(() => 150)];
    const ponteiro = {
      pointerId: 1, button: 0, clientX: 30,
      preventDefault() {},
      currentTarget: { setPointerCapture() {} },
    } as unknown as PointerEvent;

    grade.iniciarRedimensionamento(ponteiro, linha, 1);
    grade.redimensionarColuna(new PointerEvent('pointermove', { pointerId: 1, clientX: 80 }));
    expect(memoria.has(chave)).toBeFalse();
    grade.encerrarRedimensionamento(ponteiro);

    const reaberta = criarGrade();
    expect(reaberta.largurasColunas[1]).toBe(200);
    reaberta.ajustarComTeclado(new KeyboardEvent('keydown', { key: 'ArrowLeft' }), linha, 2);
    const larguras = criarGrade().largurasColunas;
    expect(larguras.slice(0, 3)).toEqual([48, 200, 140]);
    expect(larguras).toEqual(reaberta.largurasColunas);
  });

  it('usa o layout automático se os dados estiverem ausentes, incompletos ou corrompidos', () => {
    expect(criarGrade().largurasColunas).toEqual([]);
    memoria.set(chave, '{"numero":180}');
    expect(criarGrade().largurasColunas).toEqual([]);
    memoria.set(chave, '{');
    expect(criarGrade().largurasColunas).toEqual([]);
  });
});
