import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "../features/home/screens/Home";
import AddRecord from "../features/records/screens/AddRecord";
import AddCategory from "../features/categories/screens/AddCategory";
import DailyRecords from "../features/records/screens/DailyRecords";
import MonthlyRecords from "../features/records/screens/MonthlyRecords";
import YearlyRecords from "../features/records/screens/YearlyRecords";
import OnboardingName from "../features/profile/screens/OnboardingName";
import OnboardingProfession from "../features/profile/screens/OnboardingProfession";
import Profile from "../features/profile/screens/Profile";
import FinancialInsights from "../features/insights/screens/FinancialInsights";
import Categories from "../features/categories/screens/Categories";
import { usersRepository } from "../features/profile/data/usersRepository";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

export function Routes() {
    const user = usersRepository.getCurrent();
    const needsOnboarding = !user?.name || !user?.profession;

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{ headerShown: false }}
                initialRouteName={needsOnboarding ? "OnboardingName" : "Home"}
            >
                <Stack.Screen name="OnboardingName" component={OnboardingName} />
                <Stack.Screen name="OnboardingProfession" component={OnboardingProfession} />
                <Stack.Screen name="Home" component={Home} />
                <Stack.Screen name="Profile" component={Profile} />
                <Stack.Screen name="FinancialInsights" component={FinancialInsights} />
                <Stack.Screen name="AddRecord" component={AddRecord} />
                <Stack.Screen name="Categories" component={Categories} />
                <Stack.Screen name="AddCategory" component={AddCategory} />
                <Stack.Screen name="DailyRecords" component={DailyRecords} />
                <Stack.Screen name="MonthlyRecords" component={MonthlyRecords} />
                <Stack.Screen name="YearlyRecords" component={YearlyRecords} />
            </Stack.Navigator>
        </NavigationContainer>
    )
}
