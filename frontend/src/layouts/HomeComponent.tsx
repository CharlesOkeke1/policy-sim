import { useOutletContext } from "react-router-dom";
import type { ChildProps } from "../pages/Home";
import { Dashboard } from "../components/Dashboard";
import type React from "react";
import type { ReactComponentElement } from "react";

type HomeComponentRouteProps = {
    component: React.ComponentType<ChildProps>;
};

export function HomeComponentRoute({ component: Component }: HomeComponentRouteProps) {
    const props = useOutletContext<ChildProps>();

    return <Component {...props} />;
}