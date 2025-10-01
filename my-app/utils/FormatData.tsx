import React from "react";

const FormatData = (timestamp: Date) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + '' + date.toLocaleDateString();
};

export default FormatData