from datetime import timedelta
from fastapi import HTTPException
from sqlalchemy.orm import Session
from app.models.desafio import Desafio, DesafioParticipante
from app.schemas.comunidade import DesafioConvite
from app.use_cases.datas_treino import data_de_hoje
from app.use_cases.exigir_usuario import exigir_usuario
from app.use_cases.ids_amigos import ids_amigos


# Convida mais amigos para um desafio que já existe (só quem criou pode convidar).
# Quem recusou ou saiu não está mais na lista de participantes, então pode ser convidado de novo
def convidar_para_desafio(db: Session, usuario_id, desafio_id, dados: DesafioConvite) -> dict:
    exigir_usuario(db, usuario_id)
    desafio = db.get(Desafio, desafio_id)
    if desafio is None:
        raise HTTPException(status_code=404, detail="Desafio não encontrado.")
    if desafio.criador_id != usuario_id:
        raise HTTPException(status_code=403, detail="Só quem criou o desafio pode convidar.")
    if data_de_hoje(dados.hoje) > desafio.data_inicio + timedelta(days=desafio.duracao_dias - 1):
        raise HTTPException(status_code=422, detail="Esse desafio já acabou.")

    convidados = set(dados.convidados)
    if usuario_id in convidados:
        raise HTTPException(status_code=422, detail="Você já participa do desafio que criou.")
    if not convidados <= ids_amigos(db, usuario_id):
        raise HTTPException(status_code=403, detail="Só é possível convidar quem já é seu amigo.")

    novos = convidados - {p.usuario_id for p in desafio.participantes}
    if not novos:
        raise HTTPException(status_code=409, detail="Essas pessoas já participam ou já foram convidadas.")

    for convidado in novos:
        desafio.participantes.append(DesafioParticipante(usuario_id=convidado, status="convidado"))
    db.commit()
    return {"convidados": len(novos)}
