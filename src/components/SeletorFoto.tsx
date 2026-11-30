import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { api } from "../services/api";
import { reduzirImagem } from "../utils/reduzirImagem";

type SeletorFotoProps = {
  valor: string;
  aoAlterar: (url: string) => void;
};

export default function SeletorFoto({ valor, aoAlterar }: SeletorFotoProps) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [imagemQuebrada, setImagemQuebrada] = useState(false);
  const [mostrarLink, setMostrarLink] = useState(false);

  async function escolher(evento: { target: { files: FileList | null; value: string } }) {
    const arquivo = evento.target.files ? evento.target.files[0] : undefined;

    evento.target.value = "";

    if (!arquivo) {
      return;
    }

    try {
      setEnviando(true);
      setErro("");
      setImagemQuebrada(false);

      const reduzida = await reduzirImagem(arquivo);
      const resposta = await api.enviarImagemProduto(reduzida);

      aoAlterar(resposta.url);
    } catch (error) {
      if (error instanceof Error) {
        setErro(error.message);
      } else {
        setErro("Não foi possível enviar a imagem.");
      }
    } finally {
      setEnviando(false);
    }
  }

  function remover() {
    setImagemQuebrada(false);
    setErro("");
    aoAlterar("");
  }

  const temImagem = valor !== "";

  return (
    <div className="md:col-span-2">
      <p className="text-sm font-bold text-slate-700">Foto do produto</p>

      <div className="mt-2 flex flex-wrap items-center gap-4">
        <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-100">
          {temImagem && !imagemQuebrada ? (
            <img
              src={valor}
              alt="Foto do produto"
              onError={() => setImagemQuebrada(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus size={30} className="text-slate-300" />
          )}
        </div>

        <div className="space-y-2">
          <label
            className={
              enviando
                ? "flex cursor-wait items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 font-bold text-white opacity-60"
                : "flex cursor-pointer items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 font-bold text-white"
            }
          >
            {enviando ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}

            {enviando ? "Enviando..." : temImagem ? "Trocar foto" : "Escolher foto"}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={enviando}
              onChange={escolher}
              className="hidden"
            />
          </label>

          {temImagem && !enviando && (
            <button
              type="button"
              onClick={remover}
              className="flex items-center gap-1.5 text-sm font-bold text-red-600"
            >
              <Trash2 size={15} />

              Remover foto
            </button>
          )}
        </div>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        JPG, PNG ou WebP. A foto é reduzida automaticamente antes do envio.
      </p>

      {imagemQuebrada && (
        <p className="mt-2 text-xs font-medium text-red-600">
          Não foi possível carregar a imagem deste endereço.
        </p>
      )}

      {erro !== "" && (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
        >
          {erro}
        </p>
      )}

      <button
        type="button"
        onClick={() => setMostrarLink(!mostrarLink)}
        className="mt-3 text-xs font-bold text-slate-500 underline"
      >
        {mostrarLink ? "Ocultar link da imagem" : "Usar link da imagem"}
      </button>

      {mostrarLink && (
        <input
          type="url"
          value={valor}
          onChange={(evento) => {
            setImagemQuebrada(false);
            aoAlterar(evento.target.value);
          }}
          placeholder="https://..."
          className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal outline-none focus:ring-2 focus:ring-brand/20"
        />
      )}
    </div>
  );
}