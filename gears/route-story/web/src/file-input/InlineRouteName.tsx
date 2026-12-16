import { FC } from "react";
import { RouteName, RouteNameProps } from "./RouteName";
import styles from "./file-input.module.css";

export const InlineRouteName: FC<RouteNameProps> = (props) => (
    <div className={styles['route-inline']}>
        <RouteName {...props} />
    </div>
);
