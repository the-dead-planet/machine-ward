import { FC } from "react";
import classNames from "classnames";
import { RouteName, RouteNameProps } from "./RouteName";
import styles from "./file-input.module.css";

export const RouteNameFooter: FC<RouteNameProps & { compact: boolean }> = ({ compact, ...props }) => (
    <div className={classNames(styles['route-footer'], compact && styles['route-footer-compact'])}>
        <RouteName {...props} />
    </div>
);
