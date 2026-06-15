using QRCoder;

namespace TCHO.Helpers;

public static class QrCodeHelper
{
    /// <summary>Gera QR Code PNG como Base64 a partir de qualquer conteúdo de texto.</summary>
    public static string GerarBase64(string content)
    {
        using var generator = new QRCodeGenerator();
        using var data = generator.CreateQrCode(content, QRCodeGenerator.ECCLevel.M);
        using var qr   = new PngByteQRCode(data);
        var bytes = qr.GetGraphic(6);
        return Convert.ToBase64String(bytes);
    }
}
