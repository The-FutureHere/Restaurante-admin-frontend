const LADO_MAXIMO = 1000;
const LIMITE_BYTES = 900 * 1024;
const QUALIDADES = [0.82, 0.7, 0.55];
const ESCALAS = [1, 0.7, 0.5];

function paraBlob(canvas: HTMLCanvasElement, qualidade: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", qualidade);
  });
}

/**
 * Reduz a foto antes do envio: lado maior de ate 1000 px, convertida para JPEG
 * e com menos de 900 KB (o backend aceita ate 1 MB).
 */
export async function reduzirImagem(arquivo: File): Promise<File> {
  if (!arquivo.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem.");
  }

  let bitmap: ImageBitmap;

  try {
    bitmap = await createImageBitmap(arquivo);
  } catch {
    throw new Error("Não foi possível ler esta imagem. Use JPG, PNG ou WebP.");
  }

  const base = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));

  for (const escala of ESCALAS) {
    const largura = Math.max(1, Math.round(bitmap.width * base * escala));
    const altura = Math.max(1, Math.round(bitmap.height * base * escala));

    const canvas = document.createElement("canvas");
    canvas.width = largura;
    canvas.height = altura;

    const contexto = canvas.getContext("2d");

    if (contexto === null) {
      bitmap.close();
      throw new Error("Seu navegador não conseguiu preparar a imagem.");
    }

    // PNG com fundo transparente viraria preto no JPEG.
    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, largura, altura);
    contexto.drawImage(bitmap, 0, 0, largura, altura);

    for (const qualidade of QUALIDADES) {
      const blob = await paraBlob(canvas, qualidade);

      if (blob !== null && blob.size <= LIMITE_BYTES) {
        bitmap.close();

        return new File([blob], "foto.jpg", { type: "image/jpeg" });
      }
    }
  }

  bitmap.close();

  throw new Error("A imagem continua grande demais. Escolha uma foto menor.");
}