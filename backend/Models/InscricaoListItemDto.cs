namespace TCHO.Models;

/// <summary>
/// DTO unificado para listagem de inscrições — combina voluntários logados e anônimos.
/// Tipo: "logado" = InscricaoAcaoSocial | "anonimo" = InscricaoVoluntario
/// </summary>
public record InscricaoListItemDto(
    int Id,
    string Tipo,
    int? VoluntarioId,
    string NomeVoluntario,
    string EmailVoluntario,
    string Status,
    DateTime InscritoEm,
    DateTime? CheckInEm
);
