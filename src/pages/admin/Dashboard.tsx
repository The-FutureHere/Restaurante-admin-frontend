import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CalendarDays,
  Clock,
  DollarSign,
  Flame,
  Package,
  Receipt,
  RefreshCw,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api, type DashboardAnual } from "../../services/api";

type ModoDashboard = "OPERACIONAL" | "MENSAL";

type PeriodoDashboard = "hoje" | "7d" | "mes";

type HoraDashboard = {
  hora: string;
  pedidos: number;
  faturamento: number;
};

type DiaDashboard = {
  dia: string;
  valor: number;
};

type ProdutoRanking = {
  produto_id: string;
  nome: string;
  imagem_url: string;
  categoria: string;
  quantidade: number;
  receita: number;
};

type DashboardResumo = {
  faturado_dia: number;
  variacao_dia: number;
  faturado_semana: number;
  ticket_medio: number;
  pedidos_hoje: number;
  pedidos_ativos: number;
  horas: HoraDashboard[];
  semana: DiaDashboard[];
  ranking: ProdutoRanking[];
};

type TooltipItem = {
  value?: number;
  dataKey?: string;
  payload?: Record<string, unknown>;
};

type CustomTooltipProps = {
  active?: boolean;
  label?: string;
  payload?: TooltipItem[];
};

const PERIODOS: { valor: PeriodoDashboard; rotulo: string }[] = [
  { valor: "hoje", rotulo: "Hoje" },
  { valor: "7d", rotulo: "7 dias" },
  { valor: "mes", rotulo: "Este mês" },
];

function brl(valor: number) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function brlCompacto(valor: number) {
  if (valor >= 1000) {
    return `R$ ${(valor / 1000).toFixed(1).replace(".", ",")}k`;
  }

  return `R$ ${Math.round(valor)}`;
}

function obterErro(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Não foi possível carregar o dashboard.";
}

export default function Dashboard() {
  const anoAtual = new Date().getFullYear();

  const [modo, setModo] = useState<ModoDashboard>("OPERACIONAL");
  const [periodo, setPeriodo] = useState<PeriodoDashboard>("hoje");
  const [ano, setAno] = useState(anoAtual);

  const [dados, setDados] = useState<DashboardResumo | null>(null);
  const [dadosAnuais, setDadosAnuais] = useState<DashboardAnual | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregarDados = useCallback(async () => {
    try {
      setCarregando(true);
      setErro("");

      if (modo === "OPERACIONAL") {
        const resposta = await api.dashboard(periodo);
        setDados(resposta as DashboardResumo);
      } else {
        const resposta = await api.dashboardAnual(ano);
        setDadosAnuais(resposta);
      }
    } catch (error) {
      setErro(obterErro(error));
    } finally {
      setCarregando(false);
    }
  }, [modo, periodo, ano]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  return (
    <main className="min-h-screen bg-slate-50/70 p-5 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-brand" />
              <p className="text-xs font-extrabold uppercase tracking-wider text-brand">
                Inteligência de Vendas
              </p>
            </div>

            <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Acompanhe faturamento, horários de pico e desempenho do cardápio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {modo === "OPERACIONAL" && (
              <div className="inline-flex rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs">
                {PERIODOS.map((item) => {
                  const ativo = periodo === item.valor;

                  return (
                    <button
                      key={item.valor}
                      type="button"
                      onClick={() => setPeriodo(item.valor)}
                      className={
                        ativo
                          ? "rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition"
                          : "rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:text-slate-900"
                      }
                    >
                      {item.rotulo}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="inline-flex rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setModo("OPERACIONAL")}
                className={
                  modo === "OPERACIONAL"
                    ? "rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white shadow-xs transition"
                    : "rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 transition hover:text-slate-900"
                }
              >
                Operacional
              </button>

              <button
                type="button"
                onClick={() => setModo("MENSAL")}
                className={
                  modo === "MENSAL"
                    ? "rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white shadow-xs transition"
                    : "rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 transition hover:text-slate-900"
                }
              >
                Anual / Meses
              </button>
            </div>

            <button
              type="button"
              onClick={carregarDados}
              disabled={carregando}
              title="Atualizar dados"
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={carregando ? "animate-spin" : ""}
              />
            </button>
          </div>
        </header>

        {erro && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span className="font-medium">{erro}</span>

            <button
              type="button"
              onClick={carregarDados}
              className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-red-700"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {carregando && <SkeletonDashboard />}

        {!carregando && !erro && modo === "OPERACIONAL" && dados && (
          <VisaoOperacional dados={dados} />
        )}

        {!carregando && !erro && modo === "MENSAL" && dadosAnuais && (
          <VisaoMensal dados={dadosAnuais} ano={ano} setAno={setAno} />
        )}
      </div>
    </main>
  );
}

function SkeletonDashboard() {
  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
          >
            <div className="flex justify-between">
              <div className="h-10 w-10 rounded-xl bg-slate-100" />
              <div className="h-6 w-16 rounded-full bg-slate-100" />
            </div>
            <div className="mt-5 h-3.5 w-24 rounded bg-slate-100" />
            <div className="mt-2.5 h-7 w-32 rounded bg-slate-200/70" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {[0, 1].map((item) => (
          <div
            key={item}
            className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6"
          >
            <div className="h-5 w-44 rounded bg-slate-200/70" />
            <div className="mt-2 h-3.5 w-60 rounded bg-slate-100" />
            <div className="mt-6 h-64 rounded-xl bg-slate-50" />
          </div>
        ))}
      </div>

      <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6" />
    </div>
  );
}

function TooltipHora({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const item = payload[0].payload as HoraDashboard | undefined;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-extrabold text-slate-900">{label}</p>

      <div className="mt-1.5 space-y-1 text-xs">
        <p className="flex items-center justify-between gap-4 text-slate-600">
          <span>Pedidos:</span>
          <b className="tabular-nums text-slate-900">
            {item?.pedidos ?? 0} un.
          </b>
        </p>

        <p className="flex items-center justify-between gap-4 text-slate-600">
          <span>Faturado:</span>
          <b className="tabular-nums text-brand">
            {brl(item?.faturamento ?? 0)}
          </b>
        </p>
      </div>
    </div>
  );
}

function TooltipMoeda({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const valor = Number(payload[0].value ?? 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-bold text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-black tabular-nums text-slate-900">
        {brl(valor)}
      </p>
    </div>
  );
}

type VisaoOperacionalProps = {
  dados: DashboardResumo;
};

function VisaoOperacional({ dados }: VisaoOperacionalProps) {
  const analiseHoras = useMemo(() => {
    if (!dados.horas || dados.horas.length === 0) {
      return { pico: null, menor: null };
    }

    let pico = dados.horas[0];
    let menor = dados.horas[0];

    for (const item of dados.horas) {
      if (item.pedidos > pico.pedidos) {
        pico = item;
      }
      if (item.pedidos < menor.pedidos) {
        menor = item;
      }
    }

    return { pico, menor };
  }, [dados.horas]);

  const maiorDiaValor = useMemo(() => {
    if (!dados.semana || dados.semana.length === 0) {
      return 0;
    }

    return dados.semana.reduce(
      (maior, item) => (item.valor > maior ? item.valor : maior),
      0
    );
  }, [dados.semana]);

  const maiorReceitaProduto = useMemo(() => {
    if (!dados.ranking || dados.ranking.length === 0) {
      return 0;
    }

    return dados.ranking.reduce(
      (maior, item) => (item.receita > maior ? item.receita : maior),
      0
    );
  }, [dados.ranking]);

  return (
    <>
      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          titulo="Faturado no Dia"
          valor={brl(dados.faturado_dia)}
          variacao={dados.variacao_dia}
          subtitulo="vs. dia anterior"
          Icone={DollarSign}
          destaque
        />

        <Kpi
          titulo="Faturado na Semana"
          valor={brl(dados.faturado_semana)}
          detalhe="Últimos 7 dias"
          subtitulo="acumulado semanal"
          Icone={TrendingUp}
        />

        <Kpi
          titulo="Ticket Médio"
          valor={brl(dados.ticket_medio)}
          detalhe="Por pedido"
          subtitulo="média do período"
          Icone={ShoppingBag}
        />

        <Kpi
          titulo="Pedidos Hoje"
          valor={String(dados.pedidos_hoje)}
          detalhe={`${dados.pedidos_ativos} em andamento`}
          subtitulo="comandas registradas"
          Icone={Receipt}
          ativo={dados.pedidos_ativos > 0}
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900">
                Movimento por Horário
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Volume de pedidos ao longo da operação
              </p>
            </div>

            {analiseHoras.pico && analiseHoras.menor && (
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                  <Flame size={13} />
                  Pico: {analiseHoras.pico.hora} ({analiseHoras.pico.pedidos})
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  <Clock size={13} />
                  Menor: {analiseHoras.menor.hora} ({analiseHoras.menor.pedidos})
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={dados.horas}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="gradientePedidos"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="var(--color-brand, #e11d48)"
                      stopOpacity={0.28}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-brand, #e11d48)"
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />

                <XAxis
                  dataKey="hora"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />

                <Tooltip content={<TooltipHora />} />

                <Area
                  type="monotone"
                  dataKey="pedidos"
                  stroke="var(--color-brand, #e11d48)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#gradientePedidos)"
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900">
                Faturamento por Dia da Semana
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Comparativo de receita diária na semana
              </p>
            </div>

            {maiorDiaValor > 0 && (
              <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold tabular-nums text-brand">
                Recorde: {brl(maiorDiaValor)}
              </span>
            )}
          </div>

          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dados.semana}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />

                <XAxis
                  dataKey="dia"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={brlCompacto}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                />

                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  content={<TooltipMoeda />}
                />

                <Bar dataKey="valor" radius={[8, 8, 4, 4]} maxBarSize={44}>
                  {dados.semana.map((entrada, index) => {
                    const ehMaior =
                      maiorDiaValor > 0 && entrada.valor === maiorDiaValor;

                    return (
                      <Cell
                        key={`dia-${index}`}
                        fill={
                          ehMaior
                            ? "var(--color-brand, #e11d48)"
                            : "#cbd5e1"
                        }
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-black text-slate-900">
              Produtos Mais Vendidos
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Ranking por receita gerada e unidades comercializadas
            </p>
          </div>

          {dados.ranking.length > 0 && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              Top {dados.ranking.length} itens
            </span>
          )}
        </div>

        {dados.ranking.length === 0 ? (
          <div className="my-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-12 text-center">
            <Package size={32} className="text-slate-300" />
            <p className="mt-3 text-sm font-bold text-slate-700">
              Nenhuma venda registrada no período
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Os itens mais pedidos aparecerão automaticamente aqui.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-slate-100">
            {dados.ranking.map((produto, index) => {
              const percentual =
                maiorReceitaProduto > 0
                  ? Math.round((produto.receita / maiorReceitaProduto) * 100)
                  : 0;

              const badgePosicao =
                index === 0
                  ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300"
                  : index === 1
                    ? "bg-slate-200 text-slate-800"
                    : index === 2
                      ? "bg-orange-100 text-orange-800"
                      : "bg-slate-100 text-slate-500";

              return (
                <div
                  key={produto.produto_id}
                  className="flex items-center gap-4 py-3.5 transition hover:bg-slate-50/70 sm:px-2"
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-black tabular-nums ${badgePosicao}`}
                  >
                    {index + 1}
                  </span>

                  {produto.imagem_url ? (
                    <img
                      src={produto.imagem_url}
                      alt={produto.nome}
                      className="h-12 w-12 shrink-0 rounded-xl border border-slate-200/70 object-cover"
                    />
                  ) : (
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-400">
                      <Package size={18} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {produto.nome}
                      </p>

                      <span className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 sm:inline-block">
                        {produto.categoria}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand transition-all duration-500"
                        style={{ width: `${percentual}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-black tabular-nums text-slate-900">
                      {brl(produto.receita)}
                    </p>
                    <p className="mt-0.5 text-xs font-medium tabular-nums text-slate-500">
                      {produto.quantidade}{" "}
                      {produto.quantidade === 1 ? "vendido" : "vendidos"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

type VisaoMensalProps = {
  dados: DashboardAnual;
  ano: number;
  setAno: (ano: number) => void;
};

function VisaoMensal({ dados, ano, setAno }: VisaoMensalProps) {
  const anoAtual = new Date().getFullYear();

  const anos = [
    anoAtual,
    anoAtual - 1,
    anoAtual - 2,
    anoAtual - 3,
    anoAtual - 4,
    anoAtual - 5,
  ];

  const maiorFaturamentoMes = useMemo(() => {
    if (!dados.meses || dados.meses.length === 0) {
      return 0;
    }

    return dados.meses.reduce(
      (maior, item) =>
        item.faturamento > maior ? item.faturamento : maior,
      0
    );
  }, [dados.meses]);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="text-base font-black text-slate-900">
            Consolidado Anual ({dados.ano})
          </h2>
          <p className="text-xs text-slate-500">
            Evolução mensal de receita e volume de pedidos de janeiro a dezembro
          </p>
        </div>

        <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
          <CalendarDays size={16} className="text-brand" />
          <span className="text-xs font-bold text-slate-600">Ano:</span>

          <select
            value={ano}
            onChange={(event) => setAno(Number(event.target.value))}
            className="bg-transparent text-sm font-black tabular-nums text-slate-900 outline-none"
          >
            {anos.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          titulo="Faturamento do Ano"
          valor={brl(dados.faturamento_total)}
          detalhe={String(dados.ano)}
          subtitulo="receita acumulada"
          Icone={DollarSign}
          destaque
        />

        <Kpi
          titulo="Ticket Médio Anual"
          valor={brl(dados.ticket_medio)}
          detalhe="Por pedido"
          subtitulo="média do ano"
          Icone={ShoppingBag}
        />

        <Kpi
          titulo="Total de Pedidos"
          valor={String(dados.total_pedidos)}
          detalhe="Concluídos"
          subtitulo="no exercício"
          Icone={Receipt}
        />

        <Kpi
          titulo="Melhor Mês"
          valor={dados.melhor_mes || "Sem vendas"}
          detalhe={
            dados.melhor_mes ? brl(dados.faturamento_melhor_mes) : "Sem dados"
          }
          subtitulo="pico de faturamento"
          Icone={Award}
        />
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-black text-slate-900">
              Receita Mensal — {dados.ano}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              O mês com maior faturamento aparece destacado
            </p>
          </div>
        </div>

        <div className="mt-6 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dados.meses}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />

              <XAxis
                dataKey="nome"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={brlCompacto}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />

              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                content={<TooltipMoeda />}
              />

              <Bar dataKey="faturamento" radius={[8, 8, 4, 4]} maxBarSize={42}>
                {dados.meses.map((mes) => {
                  const ehMelhor =
                    maiorFaturamentoMes > 0 &&
                    mes.faturamento === maiorFaturamentoMes;

                  return (
                    <Cell
                      key={mes.mes}
                      fill={
                        ehMelhor
                          ? "var(--color-brand, #e11d48)"
                          : "#cbd5e1"
                      }
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 p-6">
          <h2 className="text-base font-black text-slate-900">
            Detalhamento Mês a Mês
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Comparativo numérico de faturamento, pedidos e ticket médio
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Mês</th>
                <th className="px-6 py-3.5">Faturamento</th>
                <th className="px-6 py-3.5">Pedidos</th>
                <th className="px-6 py-3.5">Ticket Médio</th>
                <th className="px-6 py-3.5 text-right">Participação</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {dados.meses.map((mes) => {
                const ticketMedio =
                  mes.pedidos > 0 ? mes.faturamento / mes.pedidos : 0;

                const participacao =
                  dados.faturamento_total > 0
                    ? (mes.faturamento / dados.faturamento_total) * 100
                    : 0;

                const ehMelhor =
                  maiorFaturamentoMes > 0 &&
                  mes.faturamento === maiorFaturamentoMes;

                return (
                  <tr
                    key={mes.mes}
                    className={
                      ehMelhor
                        ? "bg-brand/[0.03] transition hover:bg-brand/[0.06]"
                        : "transition hover:bg-slate-50/80"
                    }
                  >
                    <td className="px-6 py-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span>{mes.nome}</span>
                        {ehMelhor && (
                          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-extrabold uppercase text-brand">
                            Melhor mês
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 font-black tabular-nums text-slate-900">
                      {brl(mes.faturamento)}
                    </td>

                    <td className="px-6 py-4 tabular-nums text-slate-600">
                      {mes.pedidos}
                    </td>

                    <td className="px-6 py-4 tabular-nums text-slate-600">
                      {brl(ticketMedio)}
                    </td>

                    <td className="px-6 py-4 text-right font-semibold tabular-nums text-slate-500">
                      {participacao.toFixed(1).replace(".", ",")}%
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-black text-slate-900">
                <td className="px-6 py-4 text-xs uppercase tracking-wider text-slate-500">
                  Total / Média
                </td>
                <td className="px-6 py-4 tabular-nums text-brand">
                  {brl(dados.faturamento_total)}
                </td>
                <td className="px-6 py-4 tabular-nums">
                  {dados.total_pedidos}
                </td>
                <td className="px-6 py-4 tabular-nums">
                  {brl(dados.ticket_medio)}
                </td>
                <td className="px-6 py-4 text-right tabular-nums">100,0%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </>
  );
}

type KpiProps = {
  titulo: string;
  valor: string;
  subtitulo: string;
  detalhe?: string;
  variacao?: number;
  destaque?: boolean;
  ativo?: boolean;
  Icone: React.ComponentType<{
    size?: number;
    className?: string;
  }>;
};

function Kpi({
  titulo,
  valor,
  subtitulo,
  detalhe,
  variacao,
  destaque = false,
  ativo = false,
  Icone,
}: KpiProps) {
  const temVariacao = typeof variacao === "number";
  const positiva = temVariacao && variacao > 0;
  const negativa = temVariacao && variacao < 0;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300">
      <div className="flex items-center justify-between gap-2">
        <span
          className={
            destaque
              ? "grid h-10 w-10 place-items-center rounded-xl bg-brand text-white shadow-xs"
              : "grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700 transition group-hover:bg-brand/10 group-hover:text-brand"
          }
        >
          <Icone size={19} />
        </span>

        {temVariacao ? (
          <span
            className={
              positiva
                ? "inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-700"
                : negativa
                  ? "inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold tabular-nums text-rose-700"
                  : "inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold tabular-nums text-slate-600"
            }
          >
            {positiva && <ArrowUpRight size={13} />}
            {negativa && <TrendingDown size={13} />}
            {positiva ? `+${variacao}%` : `${variacao}%`}
          </span>
        ) : detalhe ? (
          <span
            className={
              ativo
                ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-700"
                : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-600"
            }
          >
            {ativo && (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            )}
            {detalhe}
          </span>
        ) : null}
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {titulo}
      </p>

      <p className="mt-1 text-2xl font-black tracking-tight tabular-nums text-slate-900">
        {valor}
      </p>

      <p className="mt-1 text-xs text-slate-400">{subtitulo}</p>
    </div>
  );
}