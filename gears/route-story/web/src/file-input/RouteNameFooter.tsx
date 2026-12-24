import { FC } from "react";
import { RouteName, RouteNameProps } from "./RouteName";
import styles from "./file-input.module.css";

export const RouteNameFooter: FC<RouteNameProps> = (props) => (
    <div className={styles['route-footer']}>
        <RouteName {...props} />
    </div>
);
