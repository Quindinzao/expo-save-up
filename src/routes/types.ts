import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { TransactionRecord } from "../database/repositories/recordsRepository";
import type { Category } from "../database/repositories/categoryRepository";

export type RootStackParamList = {
    OnboardingName: undefined;
    OnboardingProfession: { name: string };
    Home: undefined;
    Profile: undefined;
    FinancialInsights: undefined;
    AddRecord: { date?: string; record?: TransactionRecord; occurrenceDate?: string } | undefined;
    Categories: undefined;
    AddCategory: { category?: Category } | undefined;
    DailyRecords: { date: string };
    MonthlyRecords: { month?: number; year?: number } | undefined;
    YearlyRecords: undefined;
};

export type AppNavigation = NativeStackNavigationProp<RootStackParamList>;

export type AppRoute<Name extends keyof RootStackParamList> = RouteProp<RootStackParamList, Name>;
