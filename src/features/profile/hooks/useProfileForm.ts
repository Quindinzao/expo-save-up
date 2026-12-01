import { useState } from "react";
import { Alert } from "react-native";
import { DEFAULT_USER_ID, usersRepository } from "../data/usersRepository";

interface Options {
    initialName?: string;
    onSaved: () => void;
}

export function useProfileForm({ initialName, onSaved }: Options) {
    const [values, setValues] = useState(() => {
        const user = usersRepository.getCurrent();
        return {
            name: initialName ?? user?.name ?? "",
            profession: user?.profession ?? "",
        };
    });

    function setField(key: keyof typeof values, value: string) {
        setValues((current) => ({ ...current, [key]: value }));
    }

    function save() {
        const name = values.name.trim();
        const profession = values.profession.trim();

        if (!name) {
            Alert.alert("Campo obrigatório", "Por favor, informe seu nome.");
            return;
        }

        if (!profession) {
            Alert.alert("Campo obrigatório", "Por favor, informe sua profissão.");
            return;
        }

        try {
            usersRepository.update({ id: DEFAULT_USER_ID, name, profession });
            onSaved();
        } catch (e) {
            Alert.alert("Erro", "Não foi possível salvar seus dados. Tente novamente.");
            console.error(e);
        }
    }

    return { values, setField, save };
}
