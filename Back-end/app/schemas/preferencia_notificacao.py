from typing import Annotated
from pydantic import BaseModel, Field, UUID4

# Hora de 0 a 23 e minuto de 0 a 59
Hora = Annotated[int, Field(ge=0, le=23)]
Minuto = Annotated[int, Field(ge=0, le=59)]


# Campos compartilhados entre leitura e atualização
class PreferenciaNotificacaoBase(BaseModel):
    cafe_ativo: bool = True
    cafe_hora: Hora = 8
    cafe_minuto: Minuto = 0

    lanche_manha_ativo: bool = True
    lanche_manha_hora: Hora = 10
    lanche_manha_minuto: Minuto = 30

    almoco_ativo: bool = True
    almoco_hora: Hora = 12
    almoco_minuto: Minuto = 30

    lanche_tarde_ativo: bool = True
    lanche_tarde_hora: Hora = 16
    lanche_tarde_minuto: Minuto = 0

    jantar_ativo: bool = True
    jantar_hora: Hora = 19
    jantar_minuto: Minuto = 30

    ceia_ativo: bool = True
    ceia_hora: Hora = 22
    ceia_minuto: Minuto = 0


# Payload para criar ou atualizar as preferências
class PreferenciaNotificacaoUpsert(PreferenciaNotificacaoBase):
    usuario_id: UUID4


# Resposta serializada com o id do registro
class PreferenciaNotificacaoResponse(PreferenciaNotificacaoBase):
    id: UUID4
    usuario_id: UUID4

    class Config:
        from_attributes = True
